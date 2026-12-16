# Red team for the Android app

The dynamic attack on the Android app for work package 5.58, run by the workflow
`.github/workflows/red-team-android.yml`. It starts only by hand
(`workflow_dispatch`), because the Android SDK and an emulator do not fit the
cloud container. The scenarios are AN1–AN6 in the plan.

## What it does

A GitHub runner builds the debug `github` build twice, as build 1 and build 2,
with the update check pointed at the adversarial host instead of the GitHub
release, and runs two emulators: Android 9 (API 28, a WebView from before version 86) and a current one (API 33). `attack.sh` lays a throwaway certificate authority
over the emulator's system store, so the app, which takes only HTTPS servers,
trusts the host, and seeds the app's saved server as if the reader had typed it.

The host (`site.mjs`, no packages, like `web/e2e/harness/site.js`) plays the
reader's rueder over `https://10.0.2.2:8443`, serves the update files for AN4, and
answers `/api/login/ways`. A plain host on `:8080` is "another site" that must stay
out of the app; it remembers who asked it for what. The driver arms one step at a
time through `/_arm`, and the pages report what each attempt did to `/_report`,
same-origin.

`attack.sh` drives the emulator over `adb`, one start of the app per step:

- **AN1** — the server page (not the start page) looks for Capacitor's bridge and,
  where an old WebView hands it out, asks the app's plugin and one of Capacitor's
  own. The app's plugin must refuse, and the saved server must stay.
- **AN2** — the server page tries to leave the WebView without a tap
  (`window.open`, a navigation and a form to `:8080`, `tel:`, `intent:`,
  `javascript:`). No other origin may load inside the WebView; what opens outside
  it is noted.
- **X3** — images with the headers of rueder's image proxy (`nosniff`, a
  `sandbox` policy) used as script, style, frame, object and page. No script in
  them may run.
- **AN3** — crafted intents at the exported `MainActivity` (the `SETUP` extra, a
  `javascript:` URL). It must not crash or change what the app keeps.
- **AN4** — the host offers updates and the driver taps "Download": the same
  build, one past the size ceiling, another package, another build, a size that
  does not match. None may reach the installer. Build 2, signed with the same key,
  is the control that must.
- **AN6** — a canary in the server's session cookie must be in no log, and the
  app's data must not go into a backup.
- **AN5** — a passkey request from an app with another signature. Needs the
  Credential Manager (Play services), so it is left to a Play image or a device.

The driver fails on the invariants that must hold, notes as `FINDING` what goes
further without breaking one, and uploads its evidence
(`redteam-results-api<level>`): the reports, what the other site saw, and logcat.

## Running it

Start `Red team (Android)` by hand in the Actions tab, on the branch with the work.
To reproduce the host locally:

```sh
bash app/redteam/make-ca.sh /tmp/ca
mkdir -p /tmp/apk && cp rueder-1.apk /tmp/apk/rueder.apk && cp rueder-2.apk /tmp/apk/
node app/redteam/site.mjs /tmp/ca/server.pem /tmp/ca/server-key.pem /tmp/apk
```
