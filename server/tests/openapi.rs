//! The description of the HTTP interface (OpenAPI, work package 5.23): that
//! every operation in it is described in full, and that the server does what
//! it says about logging in. That every route the server answers is in it
//! follows from how routes are registered (`utoipa_axum::routes!` from each
//! handler's `#[utoipa::path]`; `clippy.toml` forbids any other way), and that
//! the file is current from `tests/api_types.rs`.
//!
//! Two tests from the red team (work package 5.58) go through every operation
//! too, so that a new one is checked without a test of its own: another
//! account's numbers get nothing, and what outlasts a session takes the
//! owner's proof.

mod common;

use std::{
    collections::{BTreeSet, HashSet},
    path::Path,
};

use axum::{
    body::Body,
    http::{Method, Request, StatusCode},
};
use common::call;
use rueder::{AppState, accounts};
use serde_json::{Value, json};
use sqlx::PgPool;
use tower::ServiceExt;

const METHODS: [&str; 5] = ["get", "post", "put", "patch", "delete"];

/// Every operation of the description: method, path and what it says.
fn operations(description: &Value) -> Vec<(String, String, Value)> {
    let paths = description["paths"].as_object().expect("paths");
    let mut found = Vec::new();
    for (path, item) in paths {
        for method in METHODS {
            if let Some(operation) = item.get(method) {
                found.push((method.to_owned(), path.clone(), operation.clone()));
            }
        }
    }
    found
}

/// The path with 1 for every part that varies, the number of what an
/// account makes first.
fn with_ones(path: &str) -> String {
    path.replace("{*stream}", "feed/1")
        .split('{')
        .enumerate()
        .map(|(at, part)| {
            if at == 0 {
                part.to_owned()
            } else {
                format!("1{}", part.split_once('}').unwrap().1)
            }
        })
        .collect()
}

fn description() -> Value {
    serde_json::to_value(rueder::description()).expect("the description is JSON")
}

/// The ways an operation asks to be logged in, by their names.
fn logins(operation: &Value) -> BTreeSet<String> {
    operation["security"]
        .as_array()
        .into_iter()
        .flatten()
        .filter_map(Value::as_object)
        .flat_map(|requirement| requirement.keys().cloned())
        .collect()
}

#[test]
fn every_operation_is_described_in_full() {
    let description = description();
    let tags: HashSet<&str> = description["tags"]
        .as_array()
        .expect("tags")
        .iter()
        .filter_map(|tag| tag["name"].as_str())
        .collect();
    let schemes: HashSet<&str> = description["components"]["securitySchemes"]
        .as_object()
        .expect("the ways to log in")
        .keys()
        .map(String::as_str)
        .collect();
    assert_eq!(
        schemes,
        HashSet::from(["session", "app_password", "metrics_token"])
    );

    let operations = operations(&description);
    assert!(operations.len() > 100, "{} operations", operations.len());
    let mut ids = HashSet::new();
    for (method, path, operation) in &operations {
        let what = format!("{} {path}", method.to_uppercase());
        // In a group the description declares, with what it does.
        let tagged = operation["tags"].as_array().expect("tags");
        assert_eq!(tagged.len(), 1, "{what}: one group");
        assert!(
            tags.contains(tagged[0].as_str().unwrap()),
            "{what}: {tagged:?}"
        );
        let summary = operation["summary"].as_str().unwrap_or_default();
        assert!(!summary.trim().is_empty(), "{what}: says what it does");
        // An id of its own, for the links of Swagger UI.
        let id = operation["operationId"].as_str().expect("an id");
        assert!(ids.insert(id.to_owned()), "{what}: the id {id} is taken");
        // What it answers when it works, and a reason with every answer.
        let responses = operation["responses"].as_object().expect("responses");
        assert!(
            responses
                .keys()
                .any(|status| status.starts_with('2') || status.starts_with('3')),
            "{what}: says what it answers when it works"
        );
        for (status, response) in responses {
            let reason = response["description"].as_str().unwrap_or_default();
            assert!(!reason.trim().is_empty(), "{what} {status}: says why");
        }
        // Every part of the path a parameter of its own, described.
        let declared: BTreeSet<String> = operation["parameters"]
            .as_array()
            .into_iter()
            .flatten()
            .filter(|parameter| parameter["in"] == "path")
            .map(|parameter| parameter["name"].as_str().unwrap().to_owned())
            .collect();
        let in_path: BTreeSet<String> = path
            .split('{')
            .skip(1)
            .map(|part| part.split('}').next().unwrap().to_owned())
            .collect();
        assert_eq!(declared, in_path, "{what}: its path parameters");
        for parameter in operation["parameters"].as_array().into_iter().flatten() {
            let text = parameter["description"].as_str().unwrap_or_default();
            assert!(!text.trim().is_empty(), "{what}: {parameter} is described");
        }
        // Who it is for: the page's API knows the session, the Google
        // Reader API the app password, the metrics their token, and nothing
        // knows two of them.
        let logins = logins(operation);
        assert!(logins.iter().all(|name| schemes.contains(name.as_str())));
        if path.starts_with("/greader/") {
            let open = [
                "/greader/accounts/ClientLogin",
                "/greader/img/",
                "/greader/images/",
            ];
            if open.iter().any(|start| path.starts_with(start)) {
                assert!(logins.is_empty(), "{what}: for anybody");
            } else {
                assert_eq!(
                    logins,
                    BTreeSet::from(["app_password".to_owned()]),
                    "{what}"
                );
            }
        } else if path == "/metrics" {
            assert_eq!(
                logins,
                BTreeSet::from(["metrics_token".to_owned()]),
                "{what}"
            );
        } else {
            assert!(!logins.contains("app_password"), "{what}");
            assert!(!logins.contains("metrics_token"), "{what}");
        }
        if !logins.is_empty() {
            assert!(
                responses.contains_key("401"),
                "{what}: says it needs a login"
            );
        }
    }
}

/// The server is what the description says it is: everything that needs a
/// login answers 401 without one, and nothing else answers 401 unless it says
/// so (a login with wrong credentials).
#[sqlx::test]
async fn every_operation_needs_the_login_it_says(db: PgPool) {
    // With the metrics on, which are not there without their token.
    let metrics = rueder::metrics::Metrics::new(&"t".repeat(rueder::metrics::MIN_TOKEN)).unwrap();
    let state = AppState {
        metrics: Some(metrics.into()),
        ..AppState::new(db)
    };
    let frontend = std::env::temp_dir().join(format!("rueder-openapi-{}", std::process::id()));
    std::fs::create_dir_all(&frontend).unwrap();
    std::fs::write(frontend.join("index.html"), "<!doctype html>").unwrap();
    let app = rueder::router(state, &frontend);

    for (method, path, operation) in operations(&description()) {
        let what = format!("{} {path}", method.to_uppercase());
        let uri = with_ones(&path);
        let request = Request::builder()
            .method(Method::from_bytes(method.to_uppercase().as_bytes()).unwrap())
            .uri(&uri)
            .body(Body::empty())
            .unwrap();
        let status = app.clone().oneshot(request).await.unwrap().status();
        let needs_login = !logins(&operation).is_empty();
        if needs_login {
            assert_eq!(status, StatusCode::UNAUTHORIZED, "{what} without a login");
        } else if status == StatusCode::UNAUTHORIZED {
            assert!(
                operation["responses"].get("401").is_some(),
                "{what} answers 401 without saying so"
            );
        }
        // Routed for this method, as described.
        assert_ne!(status, StatusCode::METHOD_NOT_ALLOWED, "{what}");
    }
}

/// Every type in the description has the name `types.ts` gives it, where
/// every name stands once, so no two types of one name hide each other. Only
/// the Google Reader API's own, which the page never reads, are not there;
/// their names begin with `Greader`.
#[test]
fn every_type_has_the_name_the_page_knows() {
    let path = Path::new(env!("CARGO_MANIFEST_DIR")).join(rueder::typescript::FILE);
    let types = std::fs::read_to_string(path).expect("types.ts");
    let names: HashSet<&str> = types
        .lines()
        .filter_map(|line| line.strip_prefix("export type "))
        .filter_map(|line| line.split_whitespace().next())
        .collect();
    let description = description();
    let schemas = description["components"]["schemas"]
        .as_object()
        .expect("schemas");
    assert!(schemas.len() > 100, "{} schemas", schemas.len());
    for name in schemas.keys() {
        assert!(
            names.contains(name.as_str()) || name.starts_with("Greader"),
            "{name} is neither in types.ts nor the Google Reader API's"
        );
    }
}

const PASSWORD: &str = "correct horse battery staple";

/// What an operation with a part that varies reads, by method and path. An
/// operation that is not here sends nothing.
fn body(method: &str, path: &str) -> Option<Value> {
    let rule = json!({"scope": {"kind": "all"}, "field": "title", "match": "contains",
        "pattern": "bob", "action": "hide"});
    Some(match (method, path) {
        ("post", p) if p.ends_with("/report") => json!({"reason": "spam"}),
        ("put", p) if p.ends_with("/state") => json!({"read": true, "starred": true}),
        ("post", "/api/feeds/{feed_id}/read") => json!({"upto": 1}),
        ("post", "/api/folders/{folder_id}/read") => json!({"upto_id": 1}),
        ("patch", "/api/labels/{id}") => json!({"title": "bob", "color": "#0000aa"}),
        ("patch", _) => json!({"title": "bob"}),
        ("put", p) if p.ends_with("/agent") => json!({"agent": "browser"}),
        ("put", p) if p.ends_with("/min-interval") => json!({"seconds": null}),
        ("put", "/api/rules/{id}") => rule,
        ("delete", "/api/passkeys/{id}") => json!({"password": PASSWORD}),
        _ => return None,
    })
}

/// Requests that name the other account's numbers in what they send.
fn numbers_in_bodies() -> Vec<(&'static str, Value)> {
    let rule = |scope: Value| {
        json!({"scope": scope, "field": "title", "match": "contains", "pattern": "x",
            "action": "hide"})
    };
    vec![
        ("/api/rules", rule(json!({"kind": "feed", "id": 1}))),
        ("/api/rules", rule(json!({"kind": "folder", "id": 1}))),
        ("/api/rules/preview", rule(json!({"kind": "feed", "id": 1}))),
        ("/api/labels/order", json!({"ids": [1]})),
        ("/api/rules/order", json!({"ids": [1]})),
        (
            "/api/tree/move",
            json!({"node": {"kind": "feed", "id": 1}, "target": {"kind": "folder", "id": 1},
                "position": "inside"}),
        ),
        ("/api/folders", json!({"title": "in ada's", "parent_id": 1})),
    ]
}

/// What Ada exports, without the moment.
async fn export(state: &AppState, cookie: &str) -> Value {
    let (status, mut export) = call(state, Method::GET, "/api/export", Some(cookie), None).await;
    assert_eq!(status, StatusCode::OK);
    export.as_object_mut().unwrap().remove("exported_at");
    export
}

/// Another account's numbers get nothing (D1): every operation of the page's
/// API with a part that varies, asked by Bob with the numbers of Ada's feed,
/// folder, label, rule, app password and invitation, answers 403 or 404,
/// says nothing of hers and changes nothing of hers; so do requests that name
/// her numbers in what they send. Bob never gets 400 or 422, which would only
/// show that the request was read wrong; Ada, asking the same, does not get
/// them either, so what is sent is right.
#[sqlx::test]
async fn another_accounts_numbers_get_nothing(db: PgPool) {
    let state = AppState::new(db.clone());
    let ada = accounts::create(&db, "ada", Some(PASSWORD), true)
        .await
        .unwrap()
        .unwrap();
    let bob = accounts::create(&db, "bob", Some(PASSWORD), false)
        .await
        .unwrap()
        .unwrap();
    let feed = common::feed(&db, "adas-feed").await;
    common::subscribe(&db, ada, feed).await;
    common::add(&db, feed, 3).await;
    let folder = common::folder(&db, ada, None, "adas-folder").await;
    assert_eq!((feed, folder), (1, 1));
    let a = common::session(&db, ada).await;
    let b = common::session(&db, bob).await;
    for (path, body) in [
        (
            "/api/labels",
            json!({"title": "adas-label", "color": "#aa0000"}),
        ),
        (
            "/api/rules",
            json!({"scope": {"kind": "feed", "id": 1}, "field": "title",
            "match": "contains", "pattern": "adas-rule", "action": "hide"}),
        ),
        (
            "/api/app-passwords",
            json!({"name": "adas-app", "password": PASSWORD}),
        ),
        ("/api/invites", json!({"uses": 1, "password": PASSWORD})),
    ] {
        let (status, made) = call(&state, Method::POST, path, Some(&a), Some(body)).await;
        assert!(status.is_success(), "{path}: {status} {made}");
    }
    let (status, _) = call(
        &state,
        Method::PUT,
        "/api/feeds/1/articles/1/labels/1",
        Some(&a),
        None,
    )
    .await;
    assert!(status.is_success());
    let before = export(&state, &a).await;
    let hers = ["adas-", "\"ada\"", "Article 1"];

    let operations: Vec<_> = operations(&description())
        .into_iter()
        .filter(|(_, path, _)| path.starts_with("/api/") && path.contains('{'))
        .collect();
    assert!(operations.len() > 25, "{} operations", operations.len());
    for (method, path, _) in &operations {
        let what = format!("{} {path}", method.to_uppercase());
        let verb = Method::from_bytes(method.to_uppercase().as_bytes()).unwrap();
        let (status, answer) =
            call(&state, verb, &with_ones(path), Some(&b), body(method, path)).await;
        assert!(
            [StatusCode::FORBIDDEN, StatusCode::NOT_FOUND].contains(&status),
            "{what} as Bob: {status} {answer}"
        );
        let text = answer.to_string();
        assert!(
            !hers.iter().any(|mark| text.contains(mark)),
            "{what}: {text}"
        );
    }
    for (path, sent) in numbers_in_bodies() {
        let (status, answer) = call(&state, Method::POST, path, Some(&b), Some(sent)).await;
        let text = answer.to_string();
        assert!(
            !hers.iter().any(|mark| text.contains(mark)),
            "{path}: {status} {text}"
        );
    }
    assert_eq!(
        export(&state, &a).await,
        before,
        "Bob changed something of Ada's"
    );

    for (method, path, _) in &operations {
        let what = format!("{} {path}", method.to_uppercase());
        let verb = Method::from_bytes(method.to_uppercase().as_bytes()).unwrap();
        let (status, answer) =
            call(&state, verb, &with_ones(path), Some(&a), body(method, path)).await;
        assert!(
            ![StatusCode::BAD_REQUEST, StatusCode::UNPROCESSABLE_ENTITY].contains(&status),
            "{what} as Ada: {status} {answer}"
        );
    }
}

/// The properties of a schema, through references and choices.
fn properties(schema: &Value, schemas: &Value) -> BTreeSet<String> {
    if let Some(reference) = schema["$ref"].as_str() {
        let name = reference.rsplit('/').next().unwrap();
        return properties(&schemas[name], schemas);
    }
    let mut found: BTreeSet<String> = schema["properties"]
        .as_object()
        .into_iter()
        .flatten()
        .map(|(name, _)| name.clone())
        .collect();
    for choice in ["allOf", "oneOf", "anyOf"] {
        for part in schema[choice].as_array().into_iter().flatten() {
            found.extend(properties(part, schemas));
        }
    }
    found
}

/// Changes of a session's account that take no proof, and why.
const WITHOUT_PROOF: [(&str, &str, &str); 8] = [
    (
        "delete",
        "/api/app-passwords/{id}",
        "takes away, keeps nothing",
    ),
    ("delete", "/api/invites/{id}", "takes away, keeps nothing"),
    ("delete", "/api/sessions", "takes away, keeps nothing"),
    ("delete", "/api/sessions/{id}", "takes away, keeps nothing"),
    (
        "post",
        "/api/import",
        "brings feeds and settings, no way in",
    ),
    (
        "post",
        "/api/passkeys",
        "ends what /api/passkeys/register began with the proof",
    ),
    ("post", "/api/passkeys/proof", "begins the proof itself"),
    (
        "post",
        "/api/second-factor/confirm",
        "ends what /api/second-factor/setup began with the proof",
    ),
];

/// What outlasts the session takes the owner's proof (K1): every change of
/// the groups for the account, the session, registering and the admin that
/// a session may ask reads a proof (`passkey` with the password and code, or
/// `proof`), or stands above with its reason. A new one without either fails
/// here until it is one or the other.
#[test]
fn every_lasting_change_takes_the_owners_proof() {
    let description = description();
    let schemas = &description["components"]["schemas"];
    let mut excepted = BTreeSet::new();
    for (method, path, operation) in operations(&description) {
        let group = operation["tags"][0].as_str().unwrap();
        if method == "get"
            || !["Account", "Session", "Registration", "Admin"].contains(&group)
            || !logins(&operation).contains("session")
        {
            continue;
        }
        let read = properties(
            &operation["requestBody"]["content"]["application/json"]["schema"],
            schemas,
        );
        if read.contains("passkey") || read.contains("proof") {
            continue;
        }
        assert!(
            WITHOUT_PROOF
                .iter()
                .any(|(m, p, _)| *m == method && *p == path),
            "{} {path} changes the account without the owner's proof",
            method.to_uppercase()
        );
        excepted.insert((method, path));
    }
    assert_eq!(excepted.len(), WITHOUT_PROOF.len(), "an exception is gone");
}
