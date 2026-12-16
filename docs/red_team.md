# rueder: Red-Team-Tests

Am 2026-12-16 griff ein Red-Team-Test eine eigene Instanz von rueder an, wie jemand, der etwas Bestimmtes erreichen will: ein fremdes Konto, fremde Daten, ein Skript im Ursprung von rueder, das interne Netz, den Server lahmlegen. Dieses Dokument sagt, wogegen geprüft wurde, wie man den Angriff wiederholt, was er fand und was davon dauerhaft geprüft wird. Den Plan mit Fionas Entscheidungen und das Protokoll jedes Angriffs führt das Doc „rueder: Plan für Red-Team-Tests“ (Reiter „Plan“ und „Funde“); hier steht, was bleibt.

- [Maßstab](#maßstab)
- [Vorgehen](#vorgehen)
- [Funde](#funde)
- [Was gehalten hat](#was-gehalten-hat)
- [Was dauerhaft geprüft wird](#was-dauerhaft-geprüft-wird)
- [Was der Test nicht sieht](#was-der-test-nicht-sieht)

## Maßstab

Die Security-Reviews lasen den Code gegen die Tabelle in [Security](architecture.md#security), die Tests je Endpunkt belegen Regeln einzeln, Fuzzing und Soak-Test suchen Panics, Hänger und Lecks. Der Red-Team-Test prüft, ob die Maßnahmen auch zusammen halten: einen Weg, den kein Test kennt, eine Kette aus zwei harmlosen Schritten. Jeder Angriff ist eine Hypothese mit dem, was dagegen halten muss.

Von Fiona entschieden:

- **Nur eine eigene Instanz** mit erfundenen Daten, nie die Produktion und nie ein fremder Server. Was „da draußen“ sein soll, ist eine eigene feindliche Site.
- **Grey Box:** Der Angreifer kennt den Code, das Repository ist öffentlich, aber kein Geheimnis der Instanz.
- **Nichts nach Zeitplan:** Der Angriff und der Workflow für die App starten nur von Hand. Was dauerhaft bleibt, läuft in den bestehenden Jobs bei Pull Requests.
- **Offene Funde stehen nicht im Repository**, auch nicht in Texten von Pull Requests, bis ihr Fix gemerged ist; nur im Doc. Ein Fix sagt, was er ändert, nicht wie der Angriff ging.
- **Nicht dabei:** die Lieferkette und die Workflows (eigenes Review) und die Seite auf GitHub Pages.

Sieben Angreifer, nach dem, was sie in der Hand haben:

| Angreifer | Hat in der Hand |
|---|---|
| A: Fremder im Internet | Anfragen an die Instanz, viele Adressen |
| B: Leser derselben Instanz | ein eigenes Konto, App-Passwörter, die API |
| C: Betreiber eines Feeds oder einer Seite | Inhalt, Antworten, Weiterleitungen und DNS seines Servers |
| D: Dieb einer Sitzung oder eines App-Passworts | einen Cookie oder ein App-Passwort, manchmal das Passwort |
| E: Fremde Website im Browser des Lesers | eine Seite, die ein angemeldeter Leser besucht |
| F: Betreiber eines feindlichen Servers für die App | einen Server, den ein Leser in die App einträgt, und jedes Skript darin |
| G: Andere App auf demselben Gerät | Intents, den geteilten Speicher, eine eigene Signatur |

Die Ziele: ein fremdes Konto übernehmen oder behalten, fremde Daten lesen, ein Skript im Ursprung von rueder oder eine Verbindung des Browsers zu einem anderen Host, den Server ins interne Netz lenken, Rechte ausweiten, lahmlegen (Server, Logins anderer, den Browser eines Lesers), rueder gegen Dritte wenden.

## Vorgehen

So lässt sich der Angriff wiederholen, etwa vor der öffentlichen Instanz (5.11) oder nach einem größeren Umbau:

1. **Instanz aufbauen:** das Image von main mit `deploy/compose.yaml` (rueder, PostgreSQL, RSSifier), davor Caddy für TLS mit `CLIENT_IP_HEADER`, wie [deploy/README.md](../deploy/README.md) es empfiehlt; offene Registrierung mit Captcha, Mail in ein Postfach zum Mitlesen (`web/e2e/harness/mail.js`), `PUBLIC_URL` gesetzt. Für Angriffe auf das Zählen der Adressen und auf langsame Clients zusätzlich direkt auf Port 3000. `FETCH_ALLOW_NETS` gibt nur die eine Adresse der feindlichen Site frei, damit PostgreSQL und RSSifier echte Ziele bleiben.
2. **Konten:** zuerst alles, was ein Dieb mit einer Sitzung behalten könnte (K1 bis K8), mit `#[sqlx::test]` neben den Tests des jeweiligen Moduls, die nur lokal laufen, solange ein Fund offen ist.
3. **Missbrauch und Breite:** Grenzen, Platte, Abruf und Mails gegen Dritte; jede Operation mit den IDs eines anderen Kontos, Admin-Operationen als Leser, XS-Leaks.
4. **Inhalte und Abruf:** ein Korpus feindlicher HTML-Stücke (Listen von DOMPurify und eigene) durch die Bereinigung und in Chromium, der Bild-Proxy als Seite, jede Stelle, an der der Server holt, gegen innere Adressen in allen Schreibweisen.
5. **Android-App:** auf GitHub unter Actions den Workflow „Red team (Android)“ von Hand starten (`.github/workflows/red-team-android.yml`). Er baut den Debug-Build und greift ihn in zwei Emulatoren an, mit Android 9 und seiner alten WebView und mit Android 13, mit `app/redteam/site.mjs` als feindlichem Server und einer eigenen Zertifizierungsstelle im Emulator ([app/redteam/README.md](../app/redteam/README.md)). `attack.sh` sagt für jedes Szenario „held“, „FINDING“ oder „FAIL“ (der Test lief nicht); die Ergebnisse hängen als Artefakt am Lauf.
6. **Funde aufschreiben** im Doc, mit Schwere, Beweis und Vorschlag; jeder Fix kommt mit einem Test, der den Angriff dauerhaft abwehrt.

## Funde

Alle behoben, jeder mit Test:

| Nr. | Schwere | Fund | Fix |
|---|---|---|---|
| K6-1 | hoch, wo OIDC an ist | Eine gestohlene Sitzung konnte eine eigene OIDC-Identität ohne Nachweis verknüpfen. | Das Konto zum Verknüpfen liegt beim Server, an den Flow gebunden ([Login über OpenID Connect](architecture.md#login-und-sitzungen)). |
| K7-1 | hoch, mit bekanntem Passwort | Der zweite Faktor ließ sich raten: Ein richtiges Passwort ohne Code löschte die Fehlversuche. | Falsche Codes zählen je Konto ([Login und Sitzungen](architecture.md#login-und-sitzungen)). |
| K8-1 | mittel | Ein Dieb konnte mit falschen Nachweisen den Login der Besitzerin sperren. | Falsche Nachweise einer Sitzung zählen auf die Sitzung, nicht auf den Namen. |
| K1-1 | mittel | Eine gestohlene Admin-Sitzung machte ohne Nachweis Einladungen, also neue Konten. | Einladungen nehmen den [Nachweis der Besitzerin](architecture.md#nachweis-der-besitzerin). |
| L1-1 | hoch, wenn direkt erreichbar | Langsame Clients hielten Verbindungen ohne Ende offen und machten den Server unerreichbar. | Zeitgrenzen für Kopf und Körper (`server/src/serve.rs`, [Header, Herkunft und Limits](architecture.md#header-herkunft-und-limits)). |
| L5-1 | hoch für eine öffentliche Instanz | Feeds mit immer neuen Einträgen konnten die Platte füllen. | Höchstens `feeds::MAX_NEW_PER_DAY` neue Artikel je Feed und Tag; die Info des Feeds sagt, was ausgelassen wurde (Fionas Wahl). |
| K2-1 | niedrig | Ein Konto mit der Mailadresse eines anderen als Name ging bei „Passwort vergessen“ vor. | Die Adresse geht vor dem Namen. |
| T2-1 | niedrig | Ein frei gewählter Name stand in Mails an fremde Adressen. | Die Bestätigungsmail nennt keinen Namen. |
| AN1-1 | hoch auf alten Geräten | Eine WebView ohne Web-Message-Listener gäbe Capacitors Brücke jeder Seite, auch der des Servers. | Die App lehnt eine solche WebView ab und sagt, sie zu aktualisieren (Fionas Wahl, [Android-App](architecture.md#android-app)). |
| AN2-1 | mittel | Die Seite des Servers konnte ohne Tippen Browser, Telefon und andere Apps öffnen. | Weg von rueder führt nur ein Tippen (`Links.way`). |
| AN-2 | niedrig | Die Startseite der App blieb manchmal stehen: Das Plugin wies ihre erste Frage ab, wenn die WebView die neue Seite noch nicht gemeldet hatte. | Das Plugin verlässt sich auf die Prüfung des Ursprungs durch die WebView. |

## Was gehalten hat

- **Konten:** Ein Code gilt einmal, auch in zwei gleichzeitigen Logins (K4). Ein neues Passwort beendet die Sitzung des Diebs und sein App-Passwort (K5). Ein Link zum neuen Passwort gilt nur für die Adresse, an die er ging, und wird unter einer Sperre eingelöst (K2). Die Grenzen zählen den letzten Wert von `CLIENT_IP_HEADER`, richtig, solange der Proxy ihn selbst setzt (K3).
- **Fremde Daten (D1, D2):** Jede Operation mit den IDs eines anderen Kontos bekam 404 und änderte nichts; die Google-Reader-API gab für fremde Feeds in jeder Schreibweise nichts.
- **Rechte (P1):** Admin-Operationen als Leser 403; ein Admin, dem das Recht genommen wird, ab der nächsten Anfrage.
- **XS-Leaks (D4):** `SameSite=Lax`, CORP und COOP `same-origin`, `X-Frame-Options: DENY` und `nosniff` an jeder Antwort.
- **XSS (X1):** 246 feindliche HTML-Stücke, nach der Bereinigung in Chromium eingesetzt, ohne CSP: kein Skript, keine fremde Anfrage, keine Navigation, kein Element, das globale Namen überschreibt, kein Baum, der sich beim zweiten Parsen ändert. Die rohen Stücke lösten in derselben Prüfung 34 Alerts aus.
- **Bild-Proxy als Seite (X3):** Ein kleines Bild geht ungeändert durch, auch mit HTML dahinter, aber `nosniff`, `sandbox` und `frame-ancestors` lassen es nicht als Seite, Skript, Stil oder Rahmen wirken. Reines HTML und SVG weist der Proxy ab.
- **SSRF (S1):** 49 Schreibweisen innerer Adressen, Weiterleitungen nach innen, Bilder, Icons und Anhänge eines Feeds, OPML und `quickadd`: Kein Lauscher im inneren Netz bekam eine Verbindung.
- **Ohne Fund:** Bomben, tröpfelnde Antworten und Weiterleitungsschleifen (L2) decken die Tests von `hardened-http` und `server/tests/fetch.rs` und das Fuzzing.
- **App:** Intents an die exportierte Activity ändern weder Server noch Update-Suche (AN3). Die Update-Suche gibt nur ein APK dieser App in dem Build weiter, den `version.json` nennt (AN4). Die Sitzung steht in keinem Log, und das Backup nimmt die Daten der WebView nicht mit (AN6).

## Was dauerhaft geprüft wird

Der Angriff selbst läuft von Hand. Drei Tests prüfen neue Endpunkte und Ansichten von selbst mit:

- **Fremde IDs (D1),** `another_accounts_numbers_get_nothing` in `server/tests/openapi.rs`: Jede Operation der API mit einer Pfad-Variable, gefragt von Bob mit den Nummern von Adas Feed, Ordner, Label, Regel, App-Passwort und Einladung, antwortet 403 oder 404, nie 400 oder 422, sagt nichts von Ada und ändert ihren Export nicht. Dieselbe Anfrage als Ada scheitert nicht am Lesen, so dass die Tabelle der Körper stimmt.
- **Nachweis (K1),** `every_lasting_change_takes_the_owners_proof` im selben Test: Jede ändernde Operation der Gruppen Konto, Sitzung, Registrierung und Admin liest einen Nachweis, oder sie steht mit Grund in `WITHOUT_PROOF`. Eine neue Operation ohne beides fällt auf.
- **Feindlicher Feed im Browser (X1),** `web/e2e/hostile.spec.ts` mit dem Feed aus `attacks` in `web/e2e/harness/site.js`: Keine Anfrage an einen anderen Host, kein Alert, im Artikel nur, was die Bereinigung durchlässt, und keine Verletzung der CSP, auch nicht auf der Statusseite.

Die Fälle der Funde stehen bei den Tests ihres Moduls, die der App in ihren Unit-Tests (`LinksTest`).

## Was der Test nicht sieht

- **AN5** (eine fremde App fragt einen Passkey für rueder an) braucht ein Image mit Play-Diensten oder ein Gerät und lief nicht.
- **Viele Netze:** Registrierung besetzen (R1) und Logins aus einem Botnetz sind Rechnungen, keine Versuche; sie stehen als [Restrisiken](architecture.md#restrisiken).
- **Hinter anderen Proxys** als Caddy, etwa nginx oder `tailscale serve`, ist das Verhalten bei langsamen Clients nicht geprüft.
- **Zeitmessungen** als Seitenkanal waren im Container zu verrauscht.
