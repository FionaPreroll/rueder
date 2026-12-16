//! Serving over TCP: a client is answered and known by its address, and one
//! that sends too slowly, or nothing, loses its connection.

use std::{net::SocketAddr, time::Duration};

use axum::{Router, extract::ConnectInfo};
use tokio::{
    io::{AsyncReadExt, AsyncWriteExt},
    net::{TcpListener, TcpStream},
};

/// Shorter than `serve::HEAD_TIME`, so that the tests do not wait for long.
const HEAD_TIME: Duration = Duration::from_millis(400);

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
