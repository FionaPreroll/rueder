//! Subscribing: finding the feeds of an address, subscribing to one, and
//! taking a list of subscriptions in and out as OPML.
//!
//! An address a reader types is fetched by the hardened HTTP client and by
//! nothing else. A web page that names no feed is asked of RSSifier, if the
//! server has it, which makes a feed of what the page lists. A feed that is
//! new is fetched before anybody subscribes to it, so no address becomes a
//! feed without being one. An OPML file is the
//! exception: its feeds are taken on trust and fetched by the next round,
//! and the ones that are none show their error in the tree.

use std::{
    collections::HashMap,
    sync::Arc,
    time::{Duration, Instant},
};

use axum::{
    Json,
    body::Bytes,
    extract::{DefaultBodyLimit, State},
    http::{HeaderMap, StatusCode, header},
    response::{IntoResponse, Response},
};
use quick_xml::{Reader, XmlVersion, events::BytesStart, events::Event};
use serde::{Deserialize, Serialize};
use sqlx::PgConnection;
use time::OffsetDateTime;
use ts_rs::TS;
use url::Url;
use utoipa::ToSchema;
use utoipa_axum::{
    router::{OpenApiRouter, UtoipaMethodRouterExt},
    routes,
};

use crate::{
    AppError, AppState, accounts,
    cleaning::{self, Rules},
    feeds,
    fetch::{self, Outcome},
    filters,
    http_client::{self, HttpClient, Request},
    monitor::Looked,
    rssifier::{self, Rssifier},
    sessions::Session,
    status::{Failure, FetchError},
    tree::{self, bad},
};

/// The longest address of a feed or a page, in bytes.
pub const MAX_URL: usize = 2000;
/// How many feeds one OPML file can bring.
pub const MAX_OPML_FEEDS: usize = 2000;
/// Who subscribes to a feed that others read already finds this many of its
/// newest articles unread, and the rest read.
pub const NEWEST_UNREAD: i32 = 10;
/// How much of a web page the search for feeds reads, in bytes. The links to
/// feeds are near the start of a page, but YouTube puts most of a megabyte of
/// scripts before its `og:url`. The limits of the parser hold for all of it.
pub const MAX_PAGE: usize = 4 * 1024 * 1024;
/// The largest OPML file, in bytes.
pub const MAX_OPML: usize = 1024 * 1024;
/// How deep the outlines of an OPML file may nest. Folders nest less deep;
/// what is deeper than they go lands in the deepest folder.
const MAX_OPML_DEPTH: usize = 32;
/// How deep folders nest; the database has the last word.
pub const MAX_FOLDER_DEPTH: usize = 5;

const ACCEPT: &str = "application/atom+xml, application/rss+xml, application/feed+json, \
                      application/xml;q=0.9, text/html;q=0.8, */*;q=0.5";

/// The types this module sends and reads, for the frontend.
pub(crate) fn types(types: &mut crate::typescript::Types) {
    types
        .add::<Find>()
        .add::<Found>()
        .add::<New>()
        .add::<Subscribed>()
        .add::<Imported>();
}

pub fn routes() -> OpenApiRouter<AppState> {
    OpenApiRouter::new()
        .routes(routes!(subscribe))
        .routes(routes!(find))
        // An OPML file may be larger than what the API is sent otherwise.
        .routes(routes!(export, import).layer(DefaultBodyLimit::max(MAX_OPML)))
}

/// The address a reader typed, as one that can be fetched. Without a scheme
/// it is taken as https. A refusal says `address`, for the page to say it in
/// its language.
pub(crate) fn address(text: &str) -> Result<Url, AppError> {
    let text = text.trim();
    if text.is_empty() || text.len() > MAX_URL || text.chars().any(char::is_control) {
        return Err(bad("address"));
    }
    let url = match text.split_once("://") {
        Some(_) => Url::parse(text),
        None => Url::parse(&format!("https://{text}")),
    };
    let url = url.map_err(|_| bad("address"))?;
    let web = matches!(url.scheme(), "http" | "https") && url.host_str().is_some();
    // A feed belongs to everybody who reads it, and so would a password in
    // its address.
    let secret = !url.username().is_empty() || url.password().is_some();
    if !web || secret {
        return Err(bad("address"));
    }
    Ok(url)
}

fn client(state: &AppState) -> Result<&HttpClient, AppError> {
    let none = || {
        let message = "this server does not fetch feeds";
        AppError::Status(StatusCode::SERVICE_UNAVAILABLE, message.into())
    };
    state.client.as_ref().ok_or_else(none)
}

fn rules(state: &AppState) -> anyhow::Result<Arc<Rules>> {
    match &state.rules {
        Some(rules) => Ok(rules.clone()),
        None => Ok(Arc::new(Rules::built_in()?)),
    }
}

/// What `POST /api/feeds/find` reads: the address of a feed or of a page that
/// names its feeds.
#[derive(Deserialize, TS, ToSchema)]
#[ts(rename = "FindFeeds")]
#[schema(as = FindFeeds)]
pub(crate) struct Find {
    pub(crate) url: String,
}

/// A feed found at an address.
#[derive(Debug, PartialEq, Eq, Serialize, TS, ToSchema)]
#[ts(rename = "FeedCandidate")]
#[schema(as = FeedCandidate)]
pub(crate) struct Candidate {
    pub(crate) url: String,
    pub(crate) title: String,
    /// The number of the feed if the reader subscribes to it already.
    feed_id: Option<i32>,
    /// A web page without a feed, whose feed RSSifier makes: of titles and
    /// summaries, not of whole texts.
    pub(crate) page: bool,
}

/// What `POST /api/feeds/find` answers.
#[derive(Serialize, TS, ToSchema)]
#[ts(rename = "FoundFeeds")]
#[schema(as = FoundFeeds)]
pub(crate) struct Found {
    pub(crate) feeds: Vec<Candidate>,
    /// Where the site sent the request on to, if it did: a site that turns
    /// readers away often sends them to its login.
    moved_to: Option<String>,
}

/// The hosts of YouTube whose pages are of a channel.
const YOUTUBE: [&str; 3] = ["youtube.com", "www.youtube.com", "m.youtube.com"];

fn is_youtube(url: &Url) -> bool {
    url.host_str().is_some_and(|host| YOUTUBE.contains(&host))
}

/// The feed of a YouTube channel, if the address is the page of one:
/// `https://www.youtube.com/channel/UC…` and what lies under it. A channel's
/// id is "UC" and 22 letters, digits, `-` or `_`.
fn youtube_feed(url: &Url) -> Option<Url> {
    if !is_youtube(url) {
        return None;
    }
    let mut path = url.path_segments()?;
    let id = path
        .next()
        .filter(|first| *first == "channel")
        .and(path.next())?;
    let valid = id.len() == 24
        && id.starts_with("UC")
        && id
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_');
    valid
        .then(|| {
            Url::parse(&format!(
                "https://www.youtube.com/feeds/videos.xml?channel_id={id}"
            ))
        })?
        .ok()
}

/// What is at an address: the feed itself, or the feeds a web page points to.
/// A page of YouTube names its channel's feed first: a page like
/// `youtube.com/@name` says which channel it is of in its `og:url`.
fn candidates(response: &http_client::Response, rules: &Rules) -> Vec<Candidate> {
    let now = OffsetDateTime::now_utc();
    if let Ok(feed) = feeds::parse(&response.body, response.url.as_str(), now, rules) {
        return vec![Candidate {
            url: response.url.to_string(),
            title: feed.title.unwrap_or_default(),
            feed_id: None,
            page: false,
        }];
    }
    let body = &response.body[..response.body.len().min(MAX_PAGE)];
    let page = cleaning::feed_page(&String::from_utf8_lossy(body), &response.url);
    let channel = is_youtube(&response.url)
        .then(|| page.address.as_ref().and_then(youtube_feed))
        .flatten()
        .or_else(|| youtube_feed(&response.url));
    let mut feeds: Vec<Candidate> = Vec::new();
    if let Some(channel) = channel {
        // The page may name the same feed, often without a name.
        let named = page.links.iter().find(|link| link.url == channel);
        let title = match named {
            Some(link) if !link.title.is_empty() && page.title.is_empty() => link.title.clone(),
            _ => page.title.clone(),
        };
        feeds.push(Candidate {
            url: channel.into(),
            title,
            feed_id: None,
            page: false,
        });
    }
    for link in page.links {
        if feeds.iter().all(|feed| feed.url != link.url.as_str()) {
            feeds.push(Candidate {
                url: link.url.into(),
                title: link.title,
                feed_id: None,
                page: false,
            });
        }
    }
    feeds
}

/// Looks at an address for feeds. An address that is a feed is the one feed;
/// a web page has the feeds it names, which nobody has looked at yet. A page
/// that names none is, where the server has RSSifier and it finds a list on
/// the page, a feed of its own.
#[utoipa::path(
    post,
    path = "/feeds/find",
    tag = "Subscribing",
    request_body = Find,
    security(("session" = [])),
    responses((status = OK, body = Found), crate::openapi::NeedsSession, (status = BAD_REQUEST, description = "Says why in words, for the page to say it in its language: `address` for what is not an address of a web page or a feed, else why the address could not be fetched, as a `FetchFailure` with the status after `status`, like `status 404` or `timeout`."), (status = TOO_MANY_REQUESTS, description = "Too many lookups of addresses from this account or sender; see `Retry-After`."), (status = SERVICE_UNAVAILABLE, description = "This server does not fetch feeds.")),
)]
pub(crate) async fn find(
    State(state): State<AppState>,
    session: Session,
    Json(find): Json<Find>,
) -> Result<Json<Found>, AppError> {
    let url = address(&find.url)?;
    if let Err(refused) = state.rates.lookup(session.account_id, Instant::now()) {
        let monitor = &state.monitor;
        monitor.lookup(Looked::Limited, Duration::ZERO, Instant::now());
        return Err(refused);
    }
    let started = Instant::now();
    let found = look(&state, &session, url).await;
    let looked = match &found {
        Ok(Json(found)) if found.feeds.is_empty() => Looked::None,
        Ok(_) => Looked::Found,
        Err(_) => Looked::Failed,
    };
    let now = Instant::now();
    state.monitor.lookup(looked, now - started, now);
    found
}

/// The feeds at an address, for [`find`].
async fn look(state: &AppState, session: &Session, url: Url) -> Result<Json<Found>, AppError> {
    // The page of a channel is not needed to know its feed, and what YouTube
    // sends in its place before somebody agreed to its cookies has none.
    let url = youtube_feed(&url).unwrap_or(url);
    let request = Request {
        accept: Some(ACCEPT),
        ..Request::new(url.as_str())
    };
    let response = client(state)?
        .get(request)
        .await
        .map_err(|err| FetchError::of(&err.to_string()))?;
    if !response.status.is_success() {
        let status = Some(response.status.as_u16());
        let failure = Failure::Status;
        return Err(FetchError { failure, status }.into());
    }
    let moved_to = (response.url != url).then(|| response.url.to_string());
    let rules = rules(state)?;
    let page = response.url.clone();
    // Reading a feed or a page takes a while.
    let mut feeds = tokio::task::spawn_blocking(move || candidates(&response, &rules)).await?;
    if feeds.is_empty()
        && let Some(rssifier) = &state.rssifier
    {
        feeds.extend(of_page(rssifier, &page).await);
    }
    // What the reader subscribes to already says so.
    let urls: Vec<String> = feeds.iter().map(|feed| feed.url.clone()).collect();
    let read = sqlx::query!(
        r#"SELECT f.id, f.feed_url, f.source = 'page' AS "page!"
           FROM subscriptions s JOIN feeds f ON f.id = s.feed_id
           WHERE s.account_id = $1 AND f.feed_url = ANY($2)"#,
        session.account_id,
        &urls,
    )
    .fetch_all(&state.db)
    .await?;
    for feed in &mut feeds {
        feed.feed_id = read
            .iter()
            .find(|row| row.feed_url == feed.url && row.page == feed.page)
            .map(|row| row.id);
    }
    Ok(Json(Found { feeds, moved_to }))
}

/// The feed RSSifier makes of a page, if it finds a list there. Why not, if it
/// does not, is no answer to the search: the page has no feed then either.
async fn of_page(rssifier: &Rssifier, page: &Url) -> Option<Candidate> {
    let response = match rssifier.feed(page.as_str(), None).await {
        Ok(response) if response.status.is_success() => response,
        Ok(response) => {
            tracing::debug!(%page, "RSSifier: {}", rssifier::problem(&response));
            return None;
        }
        Err(err) => {
            tracing::warn!("RSSifier cannot be reached: {err}");
            return None;
        }
    };
    let made: rssifier::Page = serde_json::from_slice(&response.body)
        .inspect_err(|err| tracing::warn!("RSSifier answers no feed: {err}"))
        .ok()?;
    let url = address(&made.home_page_url).ok()?;
    Some(Candidate {
        url: url.into(),
        title: made.title,
        feed_id: None,
        page: true,
    })
}

/// What `POST /api/feeds` reads. It answers with `Subscribed`.
#[derive(Deserialize, TS, ToSchema)]
#[ts(rename = "NewSubscription", optional_fields = nullable)]
#[schema(as = NewSubscription)]
pub(crate) struct New {
    pub(crate) url: String,
    pub(crate) folder_id: Option<i32>,
    /// The address is of a web page without a feed, as the search found it:
    /// its feed comes from RSSifier.
    pub(crate) page: Option<bool>,
}

/// The answer to subscribing: the number of the feed.
#[derive(Serialize, TS, ToSchema)]
pub(crate) struct Subscribed {
    pub(crate) id: i32,
}

/// The feed at this address that is there already, of a web page or not: the
/// oldest, as the store does not rule out two.
async fn known(
    conn: &mut PgConnection,
    url: &str,
    page: bool,
    before: Option<i32>,
) -> sqlx::Result<Option<i32>> {
    sqlx::query_scalar!(
        "SELECT id FROM feeds
         WHERE feed_url = $1 AND (source = 'page') = $2 AND ($3::int4 IS NULL OR id < $3)
         ORDER BY id LIMIT 1",
        url,
        page,
        before,
    )
    .fetch_optional(conn)
    .await
}

/// Whether the operator blocked the feed: nobody subscribes to it anew.
async fn blocked(conn: &mut PgConnection, feed_id: i32) -> sqlx::Result<bool> {
    Ok(sqlx::query_scalar!(
        r#"SELECT blocked_at IS NOT NULL AS "blocked!" FROM feeds WHERE id = $1"#,
        feed_id
    )
    .fetch_optional(conn)
    .await?
    .unwrap_or(false))
}

/// Makes a feed of an address, or of a web page through RSSifier: fetches it,
/// and keeps it only if that worked.
async fn create(state: &AppState, url: &Url, page: bool) -> Result<i32, AppError> {
    let (client, rules) = (client(state)?, rules(state)?);
    let rssifier = state.rssifier.as_deref();
    if page && rssifier.is_none() {
        let message = "this server reads no web pages without a feed";
        return Err(AppError::Status(
            StatusCode::SERVICE_UNAVAILABLE,
            message.into(),
        ));
    }
    let source = if page { "page" } else { "feed" };
    let id = sqlx::query_scalar!(
        "INSERT INTO feeds (feed_url, source) VALUES ($1, $2) RETURNING id",
        url.as_str(),
        source,
    )
    .fetch_one(&state.db)
    .await?;
    let outcome = fetch::fetch_feed(&state.db, client, rssifier, &rules, id).await;
    let mut conn = state.db.acquire().await?;
    // Somebody may have made the same feed meanwhile: the older one stays.
    let older = match &outcome {
        Ok(Outcome::Fetched(_) | Outcome::NotModified) => {
            known(&mut conn, url.as_str(), page, Some(id)).await?
        }
        _ => None,
    };
    if older.is_some() || !matches!(outcome, Ok(Outcome::Fetched(_) | Outcome::NotModified)) {
        sqlx::query!(
            "DELETE FROM feeds WHERE id = $1
             AND NOT EXISTS (SELECT 1 FROM subscriptions WHERE feed_id = $1)",
            id
        )
        .execute(&mut *conn)
        .await?;
    }
    match (outcome?, older) {
        (Outcome::Failed(reason), _) => Err(FetchError::of(&reason).into()),
        (_, Some(older)) => Ok(older),
        (_, None) => Ok(id),
    }
}

/// Subscribes an account to a feed, at the end of a folder or of the top
/// level. `false` if it reads the feed already. The caller holds the lock of
/// the account's tree.
///
/// Of a feed with a history only the newest articles are unread; a feed that
/// is `fresh` brings what its first fetch finds.
async fn add(
    conn: &mut PgConnection,
    account_id: i32,
    feed_id: i32,
    folder: Option<i32>,
    fresh: bool,
) -> Result<bool, AppError> {
    let reads = sqlx::query_scalar!(
        "SELECT feed_id FROM subscriptions WHERE account_id = $1 AND feed_id = $2",
        account_id,
        feed_id
    )
    .fetch_optional(&mut *conn)
    .await?;
    if reads.is_some() {
        return Ok(false);
    }
    tree::room_for_subscription(conn, account_id).await?;
    tree::room_for_feed(conn, account_id, folder).await?;
    let position = tree::end_of(conn, account_id, folder).await?;
    sqlx::query!(
        "INSERT INTO subscriptions (account_id, feed_id, folder_id, position, read_upto)
         SELECT $1, f.id, $3, $4, CASE WHEN $5 THEN 0 ELSE greatest(f.last_seq - $6, 0) END
         FROM feeds f
         WHERE f.id = $2",
        account_id,
        feed_id,
        folder,
        position,
        fresh,
        NEWEST_UNREAD,
    )
    .execute(&mut *conn)
    .await?;
    filters::subscribed(conn, account_id, feed_id).await?;
    Ok(true)
}

async fn own_folder(conn: &mut PgConnection, account_id: i32, id: i32) -> Result<(), AppError> {
    let own = sqlx::query_scalar!(
        "SELECT id FROM folders WHERE account_id = $1 AND id = $2",
        account_id,
        id
    )
    .fetch_optional(conn)
    .await?;
    own.map(|_| ()).ok_or(AppError::NotFound)
}

/// Subscribes to the feed at an address: 201 with its number, or 200 if the
/// reader has it already. The address has to be the feed itself, or with
/// `page` a web page whose feed RSSifier makes; `find` says which feeds a web
/// page has.
#[utoipa::path(
    post,
    path = "/feeds",
    tag = "Subscribing",
    request_body = New,
    security(("session" = [])),
    responses((status = CREATED, description = "Subscribed.", body = Subscribed), (status = OK, description = "The account reads this feed already.", body = Subscribed), crate::openapi::NeedsSession, (status = BAD_REQUEST, description = "Not a feed, or as many feeds as an account may have (2,000). Says in words why an address is none, as `POST /feeds/find` does; `unreadable` is what is no feed."), (status = FORBIDDEN, description = "The operator blocked this feed."), (status = TOO_MANY_REQUESTS, description = "Too many lookups of addresses; see `Retry-After`."), (status = SERVICE_UNAVAILABLE, description = "This server does not fetch feeds, or reads no web pages without a feed.")),
)]
pub(crate) async fn subscribe(
    State(state): State<AppState>,
    session: Session,
    Json(new): Json<New>,
) -> Result<(StatusCode, Json<Subscribed>), AppError> {
    let account_id = session.account_id;
    let url = address(&new.url)?;
    let page = new.page.unwrap_or(false);
    let mut conn = state.db.acquire().await?;
    if let Some(folder) = new.folder_id {
        own_folder(&mut conn, account_id, folder).await?;
    }
    // A feed is known by its address as it is written here, or as the old
    // rueder wrote it down.
    let mut feed = known(&mut conn, url.as_str(), page, None).await?;
    if feed.is_none() && new.url.trim() != url.as_str() {
        feed = known(&mut conn, new.url.trim(), page, None).await?;
    }
    if let Some(id) = feed
        && blocked(&mut conn, id).await?
    {
        let message = "the operator of this rueder blocked this feed";
        return Err(AppError::Status(StatusCode::FORBIDDEN, message.into()));
    }
    drop(conn);
    let (id, fresh) = match feed {
        Some(id) => (id, false),
        None => {
            // Only a feed nobody reads yet is fetched here.
            let now = Instant::now();
            state.rates.lookup(account_id, now)?;
            state.rates.new_feeds(account_id, 1, now)?;
            (create(&state, &url, page).await?, true)
        }
    };
    let mut tx = state.db.begin().await?;
    accounts::lock(&mut tx, account_id).await?;
    if let Some(folder) = new.folder_id {
        own_folder(&mut tx, account_id, folder).await?;
    }
    let added = add(&mut tx, account_id, id, new.folder_id, fresh).await?;
    tx.commit().await?;
    let status = if added {
        StatusCode::CREATED
    } else {
        StatusCode::OK
    };
    Ok((status, Json(Subscribed { id })))
}

/// A text as it stands in an XML attribute. Characters XML has no way to
/// write are left out.
fn xml(text: &str) -> String {
    let mut escaped = String::with_capacity(text.len());
    for letter in text.chars() {
        match letter {
            '&' => escaped.push_str("&amp;"),
            '<' => escaped.push_str("&lt;"),
            '>' => escaped.push_str("&gt;"),
            '"' => escaped.push_str("&quot;"),
            '\t' | '\n' | '\r' => escaped.push(' '),
            '\u{FFFE}' | '\u{FFFF}' => {}
            _ if letter.is_control() => {}
            _ => escaped.push(letter),
        }
    }
    escaped
}

/// A node of the tree on its way into an OPML file.
enum Entry {
    Folder(i32),
    Feed {
        url: String,
        site: Option<String>,
        page: bool,
    },
}

/// The namespace of what rueder adds to an OPML file: `rueder:source="page"`
/// marks a web page without a feed, which RSSifier reads.
const OPML_NAMESPACE: &str = "https://fionapreroll.github.io/rueder/opml";

/// The account's subscriptions as an OPML file, folders as outlines around
/// their feeds. A web page without a feed is a link (`type="link"`) marked
/// as a page, so that other readers do not take it for a feed.
#[utoipa::path(
    get,
    path = "/opml",
    tag = "Subscribing",
    security(("session" = [])),
    responses((status = OK, description = "The OPML file, to download.", content_type = "text/x-opml"), crate::openapi::NeedsSession),
)]
async fn export(State(state): State<AppState>, session: Session) -> Result<Response, AppError> {
    let rows = sqlx::query!(
        r#"SELECT true AS "folder!", id AS "id!", parent_id AS parent, title AS "title!",
                  position AS "position!", NULL::text AS feed_url, NULL::text AS site_url,
                  false AS "page!"
           FROM folders WHERE account_id = $1
           UNION ALL
           SELECT false, s.feed_id, s.folder_id, coalesce(s.title, nullif(f.title, ''), f.feed_url),
                  s.position, f.feed_url, f.site_url, f.source = 'page'
           FROM subscriptions s JOIN feeds f ON f.id = s.feed_id WHERE s.account_id = $1
           ORDER BY 5, 1 DESC, 2"#,
        session.account_id
    )
    .fetch_all(&state.db)
    .await?;
    let mut levels: HashMap<Option<i32>, Vec<(String, Entry)>> = HashMap::new();
    for row in rows {
        let entry = match (row.folder, row.feed_url) {
            (false, Some(url)) => Entry::Feed {
                url,
                site: row.site_url,
                page: row.page,
            },
            _ => Entry::Folder(row.id),
        };
        levels
            .entry(row.parent)
            .or_default()
            .push((row.title, entry));
    }

    let mut out = format!(
        "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n\
         <opml version=\"2.0\" xmlns:rueder=\"{OPML_NAMESPACE}\">\n  <head>\n    \
         <title>rueder</title>\n  </head>\n  <body>\n",
    );
    // What is still to write, the last first; `None` closes a folder.
    let mut waiting: Vec<(usize, Option<(String, Entry)>)> = Vec::new();
    let mut push = |waiting: &mut Vec<_>, parent: Option<i32>, depth: usize| {
        let level = levels.remove(&parent).unwrap_or_default();
        waiting.extend(level.into_iter().rev().map(|node| (depth, Some(node))));
    };
    push(&mut waiting, None, 0);
    while let Some((depth, node)) = waiting.pop() {
        let indent = "  ".repeat(depth + 2);
        match node {
            None => out.push_str(&format!("{indent}</outline>\n")),
            Some((title, Entry::Folder(id))) => {
                let title = xml(&title);
                out.push_str(&format!(
                    "{indent}<outline text=\"{title}\" title=\"{title}\">\n"
                ));
                waiting.push((depth, None));
                push(&mut waiting, Some(id), depth + 1);
            }
            Some((
                title,
                Entry::Feed {
                    url, page: true, ..
                },
            )) => {
                let (title, url) = (xml(&title), xml(&url));
                out.push_str(&format!(
                    "{indent}<outline type=\"link\" text=\"{title}\" title=\"{title}\" \
                     url=\"{url}\" rueder:source=\"page\"/>\n"
                ));
            }
            Some((title, Entry::Feed { url, site, .. })) => {
                let (title, url) = (xml(&title), xml(&url));
                let site = site.map(|site| format!(" htmlUrl=\"{}\"", xml(&site)));
                let site = site.unwrap_or_default();
                out.push_str(&format!(
                    "{indent}<outline type=\"rss\" text=\"{title}\" title=\"{title}\" \
                     xmlUrl=\"{url}\"{site}/>\n"
                ));
            }
        }
    }
    out.push_str("  </body>\n</opml>\n");
    let headers = [
        (header::CONTENT_TYPE, "text/x-opml; charset=utf-8"),
        (
            header::CONTENT_DISPOSITION,
            "attachment; filename=\"rueder.opml\"",
        ),
    ];
    Ok((headers, out).into_response())
}

/// What an OPML file asks for: folders, and feeds in them.
#[derive(Debug, Default, PartialEq, Eq)]
pub struct Outline {
    /// The folders by the names from the top level down, each once, a folder
    /// after the one it is in.
    pub folders: Vec<Vec<String>>,
    /// The feeds in the order of the file, each address once as a feed and
    /// once as a page: the folder it
    /// is in (empty at the top level), its address, its name and whether it
    /// is a web page without a feed.
    pub feeds: Vec<(Vec<String>, Url, Option<String>, bool)>,
    /// Both in the order of the file, by their place in the lists above.
    pub order: Vec<Step>,
    /// Outlines that were left out: a feed without an address that can be
    /// fetched, or one beyond [`MAX_OPML_FEEDS`].
    pub skipped: usize,
}

/// A folder or a feed of an [`Outline`], by its place in the list of them.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Step {
    Folder(usize),
    Feed(usize),
}

/// A name from an OPML file as a name in the tree: within the length, without
/// control characters, or none.
pub(crate) fn name(text: &str) -> Option<String> {
    let name: String = text.chars().filter(|c| !c.is_control()).collect();
    let name: String = name.trim().chars().take(tree::MAX_TITLE).collect();
    let name = name.trim_end();
    (!name.is_empty()).then(|| name.to_owned())
}

fn attributes(outline: &BytesStart<'_>) -> HashMap<String, String> {
    let mut found = HashMap::new();
    // An attribute that cannot be read is as good as not there.
    for attribute in outline.attributes().flatten() {
        let key = attribute.key.as_ref().to_ascii_lowercase();
        if let Ok(value) = attribute.normalized_value(XmlVersion::Implicit1_0) {
            found.entry(key).or_insert_with(|| value.into_owned());
        }
    }
    found
}

/// Reads an OPML file. An outline with an address (`xmlUrl`) is a feed, one
/// marked `rueder:source="page"` with an address (`url`) a web page without
/// a feed; one without is a folder, named by `text` or `title`, and holds
/// what is in it. The mark counts only with the prefix rueder writes.
/// Folders deeper than the tree allows give what they hold to the deepest
/// folder that fits.
pub fn outline(file: &str) -> Result<Outline, &'static str> {
    let mut reader = Reader::from_str(file);
    let mut result = Outline::default();
    // For every outline that is open: whether it added a folder to the path.
    let mut open: Vec<bool> = Vec::new();
    let mut path: Vec<String> = Vec::new();
    let mut seen = std::collections::HashSet::new();
    loop {
        let event = reader
            .read_event()
            .map_err(|_| "this is not an OPML file")?;
        let (start, closed) = match event {
            Event::Start(start) => (start, false),
            Event::Empty(start) => (start, true),
            Event::End(end) => {
                if end.name().as_ref().eq_ignore_ascii_case("outline") && open.pop() == Some(true) {
                    path.pop();
                }
                continue;
            }
            Event::Eof => break,
            _ => continue,
        };
        if !start.name().as_ref().eq_ignore_ascii_case("outline") {
            continue;
        }
        if open.len() >= MAX_OPML_DEPTH {
            return Err("the outlines of this file nest too deep");
        }
        let attributes = attributes(&start);
        let title = ["text", "title"]
            .iter()
            .find_map(|key| attributes.get(*key).and_then(|text| name(text)));
        let mut is_folder = false;
        let page = attributes.get("rueder:source").is_some_and(|s| s == "page");
        match attributes.get(if page { "url" } else { "xmlurl" }) {
            Some(url) => match address(url) {
                Ok(url) if result.feeds.len() >= MAX_OPML_FEEDS => {
                    drop(url);
                    result.skipped += 1;
                }
                Ok(url) => {
                    if seen.insert((url.clone(), page)) {
                        result.order.push(Step::Feed(result.feeds.len()));
                        result.feeds.push((path.clone(), url, title, page));
                    }
                }
                Err(_) => result.skipped += 1,
            },
            None => {
                if let Some(title) = title
                    && !closed
                    && path.len() < MAX_FOLDER_DEPTH
                {
                    path.push(title);
                    is_folder = true;
                    if !result.folders.contains(&path) {
                        if result.folders.len() as i64 >= tree::MAX_FOLDERS {
                            return Err("this file has too many folders");
                        }
                        result.order.push(Step::Folder(result.folders.len()));
                        result.folders.push(path.clone());
                    }
                }
            }
        }
        if !closed {
            open.push(is_folder);
        }
    }
    Ok(result)
}

/// What an import did.
///
/// `POST /api/opml` answers with it; the request is the file itself.
#[derive(Serialize, TS, ToSchema)]
#[ts(rename = "OpmlImported")]
#[schema(as = OpmlImported)]
struct Imported {
    /// Feeds the account reads now and did not before.
    feeds: usize,
    /// Folders that were made.
    folders: usize,
    /// Feeds of the file the account read already.
    known: usize,
    /// Outlines that were left out, see [`Outline::skipped`].
    skipped: usize,
}

/// Takes the subscriptions of an OPML file, sent as the body. Folders are
/// found by their name or made; feeds the account reads already stay where
/// they are. The feeds are not fetched here: the next round does that.
///
/// Up to 1 MiB and 2,000 feeds.
#[utoipa::path(
    post,
    path = "/opml",
    tag = "Subscribing",
    request_body(content = String, content_type = "text/x-opml", description = "The OPML file, as `text/x-opml` or XML."),
    security(("session" = [])),
    responses((status = OK, body = Imported), crate::openapi::NeedsSession, (status = BAD_REQUEST, description = "Not OPML, or more than it may hold."), (status = PAYLOAD_TOO_LARGE, description = "Over 1 MiB."), (status = UNSUPPORTED_MEDIA_TYPE, description = "Not sent as `text/x-opml` or XML.")),
)]
async fn import(
    State(state): State<AppState>,
    session: Session,
    headers: HeaderMap,
    body: Bytes,
) -> Result<Json<Imported>, AppError> {
    // Can bring many feeds and folders: one of only a few at a time (see `rate`).
    let _turn = state.rates.heavy(session.account_id).await?;
    let account_id = session.account_id;
    // Said to be XML: a form on somebody else's page cannot say that.
    let kind = headers.get(header::CONTENT_TYPE);
    let kind = kind.and_then(|kind| kind.to_str().ok()).unwrap_or_default();
    let kind = kind.split(';').next().unwrap_or_default().trim();
    if !["text/x-opml", "text/xml", "application/xml"]
        .iter()
        .any(|known| kind.eq_ignore_ascii_case(known))
    {
        let message = "an OPML file comes as text/x-opml or XML";
        return Err(AppError::Status(
            StatusCode::UNSUPPORTED_MEDIA_TYPE,
            message.into(),
        ));
    }
    let read = tokio::task::spawn_blocking(move || outline(&String::from_utf8_lossy(&body)));
    let outline = read.await?.map_err(bad)?;
    let mut tx = state.db.begin().await?;
    let taken = take(&mut tx, account_id, &outline).await?;
    // Over the limit, nothing of the file is taken.
    state
        .rates
        .new_feeds(account_id, taken.created(), Instant::now())?;
    tx.commit().await?;
    let added = taken.feeds.iter().filter(|feed| feed.added).count();
    Ok(Json(Imported {
        feeds: added,
        folders: taken.folders_made,
        known: taken.feeds.len() - added,
        skipped: outline.skipped,
    }))
}

/// What [`take`] did with an outline.
pub(crate) struct Taken {
    /// The folders of the outline by their names from the top down.
    pub folders: HashMap<Vec<String>, i32>,
    /// How many folders were made.
    pub folders_made: usize,
    /// The feeds of the outline, in its order.
    pub feeds: Vec<TakenFeed>,
}

impl Taken {
    /// How many feeds nobody had before were made.
    pub fn created(&self) -> usize {
        self.feeds.iter().filter(|feed| feed.created).count()
    }
}

/// A feed of an outline as [`take`] found or made it.
pub(crate) struct TakenFeed {
    pub feed_id: i32,
    /// Nobody had this feed before: it was made here.
    pub created: bool,
    /// The account did not read it before.
    pub added: bool,
}

/// Takes the folders and feeds of an outline into an account's tree, inside
/// the caller's transaction, which it locks the tree in. Folders are found by
/// their name in their place or made; feeds the account reads already stay
/// where they are. Nothing is fetched here: the next round does that.
pub(crate) async fn take(
    tx: &mut PgConnection,
    account_id: i32,
    outline: &Outline,
) -> Result<Taken, AppError> {
    accounts::lock(&mut *tx, account_id).await?;
    let mut taken = Taken {
        folders: HashMap::new(),
        folders_made: 0,
        feeds: Vec::new(),
    };

    // A folder is the one of that name in that place, or a new one.
    let ids = &mut taken.folders;
    let have = sqlx::query_scalar!(
        r#"SELECT count(*) AS "n!" FROM folders WHERE account_id = $1"#,
        account_id
    )
    .fetch_one(&mut *tx)
    .await?;
    for step in &outline.order {
        match *step {
            Step::Folder(at) => {
                let Some((title, above)) = outline.folders.get(at).and_then(|p| p.split_last())
                else {
                    continue;
                };
                let parent = ids.get(above).copied();
                let existing = sqlx::query_scalar!(
                    "SELECT id FROM folders
                     WHERE account_id = $1 AND parent_id IS NOT DISTINCT FROM $2 AND title = $3
                     ORDER BY position, id LIMIT 1",
                    account_id,
                    parent,
                    title,
                )
                .fetch_optional(&mut *tx)
                .await?;
                let id = match existing {
                    Some(id) => id,
                    None => {
                        if have + taken.folders_made as i64 >= tree::MAX_FOLDERS {
                            return Err(bad("too many folders"));
                        }
                        taken.folders_made += 1;
                        let position = tree::end_of(&mut *tx, account_id, parent).await?;
                        sqlx::query_scalar!(
                            "INSERT INTO folders (account_id, parent_id, title, position)
                             VALUES ($1, $2, $3, $4) RETURNING id",
                            account_id,
                            parent,
                            title,
                            position,
                        )
                        .fetch_one(&mut *tx)
                        .await
                        .map_err(tree::rule)?
                    }
                };
                ids.insert(outline.folders[at].clone(), id);
            }
            Step::Feed(at) => {
                let Some((path, url, title, page)) = outline.feeds.get(at) else {
                    continue;
                };
                let (feed_id, created) = match known(&mut *tx, url.as_str(), *page, None).await? {
                    // A blocked feed comes in neither with a file nor with a move.
                    Some(id) if blocked(&mut *tx, id).await? => continue,
                    Some(id) => (id, false),
                    None => {
                        let id = sqlx::query_scalar!(
                            "INSERT INTO feeds (feed_url, title, source) VALUES ($1, $2, $3)
                             RETURNING id",
                            url.as_str(),
                            title.as_deref().unwrap_or_default(),
                            if *page { "page" } else { "feed" },
                        )
                        .fetch_one(&mut *tx)
                        .await?;
                        (id, true)
                    }
                };
                let added =
                    add(&mut *tx, account_id, feed_id, ids.get(path).copied(), false).await?;
                taken.feeds.push(TakenFeed {
                    feed_id,
                    created,
                    added,
                });
            }
        }
    }
    Ok(taken)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn url(text: &str) -> Url {
        Url::parse(text).unwrap()
    }

    fn names(path: &[&str]) -> Vec<String> {
        path.iter().map(|name| (*name).to_owned()).collect()
    }

    /// A made-up channel: "UC" and 22 more.
    const CHANNEL: &str = "UC0123456789abcdefABCD_-";

    fn feed_of(channel: &str) -> String {
        format!("https://www.youtube.com/feeds/videos.xml?channel_id={channel}")
    }

    #[test]
    fn the_page_of_a_youtube_channel_has_the_channels_feed() {
        let feed = |text: &str| youtube_feed(&url(text)).map(String::from);
        let expected = Some(feed_of(CHANNEL));
        for page in [
            format!("https://www.youtube.com/channel/{CHANNEL}"),
            format!("https://youtube.com/channel/{CHANNEL}/videos"),
            format!("https://m.youtube.com/channel/{CHANNEL}?si=x"),
            format!("http://www.youtube.com/channel/{CHANNEL}/"),
        ] {
            assert_eq!(feed(&page), expected, "{page}");
        }
        for page in [
            "https://www.youtube.com/@someone".to_owned(),
            "https://www.youtube.com/channel/".to_owned(),
            format!("https://www.youtube.com/c/{CHANNEL}"),
            format!("https://www.youtube.com/watch/channel/{CHANNEL}"),
            format!("https://notyoutube.com/channel/{CHANNEL}"),
            format!("https://www.youtube.com.example/channel/{CHANNEL}"),
            // Too short, too long, not "UC", a letter that is none.
            "https://www.youtube.com/channel/UC0123".to_owned(),
            format!("https://www.youtube.com/channel/{CHANNEL}x"),
            format!("https://www.youtube.com/channel/XX{}", &CHANNEL[2..]),
            format!("https://www.youtube.com/channel/{}%26", &CHANNEL[..22]),
            format!("https://www.youtube.com/channel/{}&a", &CHANNEL[..22]),
        ] {
            assert_eq!(feed(&page), None, "{page}");
        }
    }

    fn page(at: &str, html: &str) -> Vec<(String, String)> {
        let response = http_client::Response {
            url: url(at),
            status: StatusCode::OK,
            headers: HeaderMap::new(),
            body: html.as_bytes().to_vec(),
        };
        let rules = Rules::built_in().unwrap();
        let found = candidates(&response, &rules).into_iter();
        found.map(|feed| (feed.url, feed.title)).collect()
    }

    #[test]
    fn a_youtube_page_names_its_channels_feed_first() {
        let og = |address: &str| {
            format!(
                "<html><head><meta property=\"og:title\" content=\"Made &amp; Up\">\
                 <meta property=\"og:url\" content=\"{address}\"></head></html>"
            )
        };
        let channel = format!("https://www.youtube.com/channel/{CHANNEL}");
        let at = "https://www.youtube.com/@madeup";
        assert_eq!(
            page(at, &og(&channel)),
            [(feed_of(CHANNEL), "Made & Up".to_owned())]
        );
        // The feed the page names itself comes once, with the other one after it.
        let named = format!(
            "<link rel=\"alternate\" type=\"application/rss+xml\" title=\"RSS\" href=\"{}\">\
             <link rel=\"alternate\" type=\"application/atom+xml\" href=\"/other.xml\">{}",
            feed_of(CHANNEL),
            og(&channel)
        );
        assert_eq!(
            page(at, &named),
            [
                (feed_of(CHANNEL), "Made & Up".to_owned()),
                (
                    "https://www.youtube.com/other.xml".to_owned(),
                    String::new()
                ),
            ]
        );
        // Only the first og:url counts.
        let twice = format!(
            "{}{}",
            og(&channel),
            og("https://www.youtube.com/channel/UCzz")
        );
        assert_eq!(page(at, &twice)[0].0, feed_of(CHANNEL));

        // An og:url that is no channel, or that some other site gives: nothing.
        assert_eq!(page(at, &og("https://www.youtube.com/@madeup")), []);
        assert_eq!(page(at, &og("javascript:alert(1)")), []);
        assert_eq!(page(at, &og(&format!("{channel}{}", "x".repeat(3000)))), []);
        assert_eq!(page("https://blog.example/", &og(&channel)), []);
        // A page that came from the channel's own address needs no og:url.
        assert_eq!(
            page(&channel, "<html></html>"),
            [(feed_of(CHANNEL), String::new())]
        );
        // An og:url beyond the limits of the parser is not read.
        let huge = format!(
            "{}{}",
            "<i></i>".repeat(cleaning::MAX_NODES + 1000),
            og(&channel)
        );
        assert_eq!(page(at, &huge), []);

        // YouTube puts its og:url behind most of a megabyte of scripts, and
        // what they say is not the page's word.
        let other = format!("https://www.youtube.com/channel/UC{}", "z".repeat(22));
        let scripts = format!(
            "<script>var data = '{}{}';</script>",
            og(&other),
            "x".repeat(1024 * 1024)
        );
        assert_eq!(
            page(at, &format!("{scripts}{}", og(&channel))),
            [(feed_of(CHANNEL), "Made & Up".to_owned())]
        );
        // What lies after the limits of the parser does not hide what came before.
        let long = format!(
            "{}{}",
            og(&channel),
            "<i></i>".repeat(cleaning::MAX_NODES + 1000)
        );
        assert_eq!(
            page(at, &long),
            [(feed_of(CHANNEL), "Made & Up".to_owned())]
        );
    }

    #[test]
    fn an_address_is_of_the_web_and_without_a_password() {
        let read = |text: &str| address(text).ok().map(String::from);
        assert_eq!(
            read(" blog.example/feed "),
            Some("https://blog.example/feed".into())
        );
        assert_eq!(
            read("http://blog.example"),
            Some("http://blog.example/".into())
        );
        assert_eq!(
            read("HTTPS://Blog.Example/A b"),
            Some("https://blog.example/A%20b".into())
        );
        for wrong in [
            "",
            "   ",
            "ftp://blog.example/feed",
            "file:///etc/passwd",
            "javascript://blog.example/%0aalert(1)",
            "https://ada:secret@blog.example/feed",
            "https://ada@blog.example/feed",
            "https://",
            "https://blog.example/\nfeed",
        ] {
            assert_eq!(read(wrong), None, "{wrong}");
        }
        assert_eq!(
            read(&format!("https://blog.example/{}", "a".repeat(MAX_URL))),
            None
        );
    }

    #[test]
    fn an_opml_file_gives_folders_and_feeds() {
        let file = r#"<?xml version="1.0" encoding="UTF-8"?>
            <opml version="2.0"><head><title>Mine</title></head><body>
              <outline text="News" title="ignored">
                <outline type="rss" text="The &amp; Example" xmlUrl="https://news.example/feed" htmlUrl="https://news.example/"/>
                <outline text="Deeper">
                  <outline type="rss" xmlUrl="https://deep.example/atom.xml"></outline>
                </outline>
                <outline text="Empty"></outline>
              </outline>
              <outline TYPE="rss" TITLE="Top" XMLURL="blog.example/rss"/>
              <outline text="News"><outline text="Again" xmlUrl="https://news.example/feed"/></outline>
              <outline text="No address" type="rss"/>
              <outline text="Not the web" xmlUrl="ftp://files.example/feed"/>
              <outline type="link" text="Club" url="https://club.example/news" rueder:source="page"/>
              <outline type="link" text="Just a link" url="https://link.example/"/>
              <outline text="Page and feed" url="https://club.example/" xmlUrl="https://club.example/feed" rueder:source="page"/>
            </body></opml>"#;
        let read = outline(file).unwrap();
        assert_eq!(
            read.folders,
            [
                names(&["News"]),
                names(&["News", "Deeper"]),
                names(&["News", "Empty"])
            ]
        );
        assert_eq!(
            read.feeds,
            [
                (
                    names(&["News"]),
                    url("https://news.example/feed"),
                    Some("The & Example".into()),
                    false
                ),
                (
                    names(&["News", "Deeper"]),
                    url("https://deep.example/atom.xml"),
                    None,
                    false
                ),
                (
                    names(&[]),
                    url("https://blog.example/rss"),
                    Some("Top".into()),
                    false
                ),
                (
                    names(&[]),
                    url("https://club.example/news"),
                    Some("Club".into()),
                    true
                ),
                (
                    names(&[]),
                    url("https://club.example/"),
                    Some("Page and feed".into()),
                    true
                ),
            ]
        );
        assert_eq!(read.skipped, 1);
        // Both in the order of the file.
        use Step::{Feed, Folder};
        assert_eq!(
            read.order,
            [
                Folder(0),
                Feed(0),
                Folder(1),
                Feed(1),
                Folder(2),
                Feed(2),
                Feed(3),
                Feed(4)
            ]
        );
    }

    #[test]
    fn folders_deeper_than_the_tree_goes_give_their_feeds_to_the_deepest() {
        let mut file = String::from("<opml><body>");
        for level in 1..=7 {
            file.push_str(&format!(
                "<outline text=\"L{level}\"><outline xmlUrl=\"https://f{level}.example/\"/>"
            ));
        }
        file.push_str(&"</outline>".repeat(7));
        file.push_str("<outline xmlUrl=\"https://top.example/\"/></body></opml>");
        let read = outline(&file).unwrap();
        assert_eq!(read.folders.len(), 5);
        let depths: Vec<_> = read.feeds.iter().map(|(path, ..)| path.len()).collect();
        assert_eq!(depths, [1, 2, 3, 4, 5, 5, 5, 0]);
    }

    #[test]
    fn an_opml_file_that_breaks_the_rules_is_refused_or_cut() {
        assert!(outline("<opml><body><outline text=\"a\"></body></opml>").is_err());
        let deep = "<outline>".repeat(MAX_OPML_DEPTH + 1);
        assert_eq!(
            outline(&format!("<opml><body>{deep}")),
            Err("the outlines of this file nest too deep")
        );
        // No entity is taken from a file but the five XML knows.
        let bomb = r#"<!DOCTYPE opml [<!ENTITY a "aaaaaaaaaa"><!ENTITY b "&a;&a;&a;&a;&a;&a;&a;&a;">]>
            <opml><body><outline text="&b;&b;&b;"><outline text="&b;" xmlUrl="https://a.example/"/></outline></body></opml>"#;
        let read = outline(bomb).unwrap();
        assert_eq!(read.folders, Vec::<Vec<String>>::new());
        assert_eq!(
            read.feeds,
            [(names(&[]), url("https://a.example/"), None, false)]
        );

        let many: String = (0..=tree::MAX_FOLDERS)
            .map(|n| {
                format!(
                    "<outline text=\"f{n}\"><outline xmlUrl=\"https://a.example/{n}\"/></outline>"
                )
            })
            .collect();
        assert_eq!(
            outline(&format!("<opml><body>{many}</body></opml>")),
            Err("this file has too many folders")
        );
        let feeds: String = (0..MAX_OPML_FEEDS + 3)
            .map(|n| format!("<outline xmlUrl=\"https://a.example/{n}\"/>"))
            .collect();
        let read = outline(&format!("<opml><body>{feeds}</body></opml>")).unwrap();
        assert_eq!((read.feeds.len(), read.skipped), (MAX_OPML_FEEDS, 3));
        // Names are cut to what the tree takes.
        let long = format!(
            "<opml><body><outline text=\" {}\u{7} \"><outline xmlUrl=\"a.example\"/></outline></body></opml>",
            "ä".repeat(300)
        );
        assert_eq!(
            outline(&long).unwrap().folders[0][0],
            "ä".repeat(tree::MAX_TITLE)
        );
        assert_eq!(outline("").unwrap(), Outline::default());
        assert_eq!(outline("not xml at all").unwrap(), Outline::default());
    }

    #[test]
    fn what_goes_into_an_opml_file_is_escaped() {
        assert_eq!(
            xml("a <b> & \"c\"\u{0}\u{8}\n d\u{FFFF}"),
            "a &lt;b&gt; &amp; &quot;c&quot;  d"
        );
    }
}
