//! Serving the router over TCP. A client gets [`HEAD_TIME`] for the head of a
//! request (its first line and headers) once the server waits for one, also
//! on a connection kept alive between requests, and as long again between
//! two pieces of a body. One that sends slower, or nothing, loses the
//! connection: otherwise a few clients that send a byte now and then would
//! hold connections, of which the operating system grants only so many,
//! until the server answers nobody. The limits for each address count only
//! requests that were read, so they do not help here.
//!
//! When the server is told to stop, it takes no new connection from that
//! moment on: the listener is closed, so a client is refused at once rather
//! than left waiting. Requests under way get [`FINISH_TIME`] to finish; then
//! [`serve`] returns, and what is still under way ends with the process, well
//! before Docker, which waits ten seconds after `SIGTERM`, would kill it. Streams
//! of events end of themselves when told to (`events::Events::stop`).
//!
//! It speaks HTTP/1.1, which is what a reverse proxy in front of it speaks;
//! HTTP/2 without TLS would first have to be told apart from it, without a
//! time limit for that.

use std::{future::Future, io::ErrorKind, net::SocketAddr, pin::pin, time::Duration};

use axum::{
    Router,
    body::Body,
    extract::{ConnectInfo, Request},
};
use hyper::{body::Incoming, server::conn::http1::Builder};
use hyper_util::{
    rt::{TokioIo, TokioTimer},
    server::graceful::GracefulShutdown,
    service::TowerToHyperService,
};
use tokio::net::TcpListener;
use tower::ServiceExt;
use tower_http::timeout::TimeoutBody;

/// How long a client may take for the head of a request, and between two
/// pieces of its body.
pub const HEAD_TIME: Duration = Duration::from_secs(30);

/// How long requests under way may take to finish once the server is told
/// to stop.
pub const FINISH_TIME: Duration = Duration::from_secs(5);

/// Serves `router` on `listener` until `shutdown` is done, then closes the
/// listener and lets the requests under way finish for at most
/// `finish_time`. `head_time` and `finish_time` are [`HEAD_TIME`] and
/// [`FINISH_TIME`] but in tests. Each request knows its sender as
/// `ConnectInfo<SocketAddr>`.
pub async fn serve(
    listener: TcpListener,
    router: Router,
    head_time: Duration,
    finish_time: Duration,
    shutdown: impl Future<Output = ()>,
) {
    let mut builder = Builder::new();
    builder
        .timer(TokioTimer::new())
        .header_read_timeout(head_time);
    let graceful = GracefulShutdown::new();
    let mut shutdown = pin!(shutdown);
    loop {
        let accepted = tokio::select! {
            accepted = listener.accept() => accepted,
            () = &mut shutdown => break,
        };
        let (stream, from) = match accepted {
            Ok(accepted) => accepted,
            // Gone before it was taken: nothing to do.
            Err(err)
                if matches!(
                    err.kind(),
                    ErrorKind::ConnectionAborted | ErrorKind::ConnectionReset
                ) =>
            {
                continue;
            }
            // Most likely out of files: some may be closed in a moment.
            Err(err) => {
                tracing::error!("cannot take a connection: {err}");
                tokio::time::sleep(Duration::from_secs(1)).await;
                continue;
            }
        };
        let service = router
            .clone()
            .map_request(move |request: Request<Incoming>| {
                let mut request = request.map(|body| Body::new(TimeoutBody::new(head_time, body)));
                request
                    .extensions_mut()
                    .insert(ConnectInfo::<SocketAddr>(from));
                request
            });
        let connection =
            builder.serve_connection(TokioIo::new(stream), TowerToHyperService::new(service));
        let connection = graceful.watch(connection);
        tokio::spawn(async move {
            if let Err(err) = connection.await {
                tracing::debug!("connection from {from}: {err}");
            }
        });
    }
    drop(listener);
    if tokio::time::timeout(finish_time, graceful.shutdown())
        .await
        .is_err()
    {
        tracing::warn!("requests still under way after {finish_time:?} are not waited for");
    }
}
