//! Serving over TCP: a client is answered and known by its address, one
//! that sends too slowly, or nothing, loses its connection, and a server that
//! is told to stop takes nobody new and waits only so long for the rest.

use std::{net::SocketAddr, time::Duration};

use axum::{Router, extract::ConnectInfo};
use tokio::{
    io::{AsyncReadExt, AsyncWriteExt},
    net::{TcpListener, TcpStream},
    sync::oneshot,
    task::JoinHandle,
};

/// Shorter than `serve::HEAD_TIME`, so that the tests do not wait for long.
const HEAD_TIME: Duration = Duration::from_millis(400);
/// Shorter than `serve::FINISH_TIME`, for the same reason.
const FINISH_TIME: Duration = Duration::from_millis(600);

/// A server that answers with the sender's address and the length of the body.
async fn started() -> TcpStream {
    let router = Router::new().fallback(
        |ConnectInfo(from): ConnectInfo<SocketAddr>, body: String| async move {
            format!("{} {}", from.ip(), body.len())
        },
    );
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let at = listener.local_addr().unwrap();
    tokio::spawn(rueder::serve::serve(
        listener,
        router,
        HEAD_TIME,
        FINISH_TIME,
        std::future::pending(),
    ));
    TcpStream::connect(at).await.unwrap()
}

/// What the server sent until it closed the connection, or None if it is
/// still open after `wait`.
async fn until_closed(stream: &mut TcpStream, wait: Duration) -> Option<String> {
    let mut read = Vec::new();
    let done = tokio::time::timeout(wait, stream.read_to_end(&mut read)).await;
    done.ok()
        .map(|_| String::from_utf8_lossy(&read).into_owned())
}

#[tokio::test]
async fn a_request_is_answered_and_knows_its_sender() {
    let mut stream = started().await;
    let request = "POST / HTTP/1.1\r\nHost: x\r\nContent-Length: 3\r\nConnection: close\r\n\r\nabc";
    stream.write_all(request.as_bytes()).await.unwrap();
    let answer = until_closed(&mut stream, Duration::from_secs(5))
        .await
        .unwrap();
    assert!(answer.starts_with("HTTP/1.1 200"), "{answer}");
    assert!(answer.ends_with("127.0.0.1 3"), "{answer}");
}

#[tokio::test]
async fn a_head_that_trickles_in_loses_the_connection() {
    let mut stream = started().await;
    // A line now and then, each well within the time, but never the whole head.
    stream.write_all(b"GET / HTTP/1.1\r\n").await.unwrap();
    for n in 0..6 {
        tokio::time::sleep(HEAD_TIME / 4).await;
        let line = format!("X-Line-{n}: y\r\n");
        if stream.write_all(line.as_bytes()).await.is_err() {
            break;
        }
    }
    let answer = until_closed(&mut stream, HEAD_TIME * 2).await;
    assert!(answer.is_some(), "the connection is still open");
}

#[tokio::test]
async fn a_connection_that_sends_nothing_is_closed() {
    let mut stream = started().await;
    let answer = until_closed(&mut stream, HEAD_TIME * 3).await;
    assert_eq!(answer.as_deref(), Some(""));
}

#[tokio::test]
async fn a_body_that_stops_coming_loses_the_connection() {
    let mut stream = started().await;
    let request = "POST / HTTP/1.1\r\nHost: x\r\nContent-Length: 10\r\n\r\nabc";
    stream.write_all(request.as_bytes()).await.unwrap();
    let answer = until_closed(&mut stream, HEAD_TIME * 3).await;
    let answer = answer.expect("the connection is still open");
    assert!(!answer.contains("200 OK"), "{answer}");
}

/// A server whose answers take `takes`, and the sender that tells it to stop.
async fn stoppable(takes: Duration) -> (SocketAddr, oneshot::Sender<()>, JoinHandle<()>) {
    let router = Router::new().fallback(move || async move {
        tokio::time::sleep(takes).await;
        "done"
    });
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let at = listener.local_addr().unwrap();
    let (stop, stopped) = oneshot::channel();
    let serving = tokio::spawn(rueder::serve::serve(
        listener,
        router,
        HEAD_TIME,
        FINISH_TIME,
        async move {
            let _ = stopped.await;
        },
    ));
    (at, stop, serving)
}

/// Sends a request, without waiting for the answer.
async fn asked(at: SocketAddr) -> TcpStream {
    let mut stream = TcpStream::connect(at).await.unwrap();
    let request = "GET / HTTP/1.1\r\nHost: x\r\n\r\n";
    stream.write_all(request.as_bytes()).await.unwrap();
    stream
}

#[tokio::test]
async fn told_to_stop_it_takes_nobody_new_and_lets_a_request_finish() {
    let (at, stop, serving) = stoppable(FINISH_TIME / 2).await;
    let mut under_way = asked(at).await;
    tokio::time::sleep(Duration::from_millis(50)).await;

    stop.send(()).unwrap();
    tokio::time::sleep(Duration::from_millis(50)).await;
    // Refused at once, not left waiting for an answer that never comes.
    let refused = TcpStream::connect(at).await.unwrap_err();
    assert_eq!(refused.kind(), std::io::ErrorKind::ConnectionRefused);
    // The request under way gets its answer, and the connection closes after it.
    let answer = until_closed(&mut under_way, FINISH_TIME).await.unwrap();
    assert!(answer.starts_with("HTTP/1.1 200"), "{answer}");
    assert!(answer.ends_with("done"), "{answer}");
    tokio::time::timeout(FINISH_TIME, serving)
        .await
        .unwrap()
        .unwrap();
}

#[tokio::test]
async fn told_to_stop_it_waits_for_a_slow_request_only_so_long() {
    let (at, stop, serving) = stoppable(Duration::from_secs(60)).await;
    let _under_way = asked(at).await;
    tokio::time::sleep(Duration::from_millis(50)).await;

    let started = tokio::time::Instant::now();
    stop.send(()).unwrap();
    tokio::time::timeout(FINISH_TIME * 2, serving)
        .await
        .expect("still serving")
        .unwrap();
    assert!(started.elapsed() >= FINISH_TIME, "{:?}", started.elapsed());
}

#[tokio::test]
async fn told_to_stop_it_closes_a_connection_that_waits_for_its_next_request() {
    let (at, stop, serving) = stoppable(Duration::ZERO).await;
    let mut idle = TcpStream::connect(at).await.unwrap();
    let request = "GET / HTTP/1.1\r\nHost: x\r\n\r\n";
    idle.write_all(request.as_bytes()).await.unwrap();
    let mut answer = [0; 512];
    let read = idle.read(&mut answer).await.unwrap();
    assert!(String::from_utf8_lossy(&answer[..read]).ends_with("done"));

    let started = tokio::time::Instant::now();
    stop.send(()).unwrap();
    // Kept alive for another request, it is closed rather than waited for.
    assert_eq!(
        until_closed(&mut idle, FINISH_TIME).await.as_deref(),
        Some("")
    );
    tokio::time::timeout(FINISH_TIME, serving)
        .await
        .unwrap()
        .unwrap();
    assert!(started.elapsed() < FINISH_TIME, "{:?}", started.elapsed());
}
