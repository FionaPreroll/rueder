// The adversarial host for the Android red team (work package 5.58). It plays
// three roles the app sees over one HTTPS origin at https://10.0.2.2:8443,
// which is how the emulator reaches the runner:
//
//   - The reader's rueder: pages that load in the WebView and try what a
//     compromised or hostile server could (call the native plugin, leave the
//     WebView, reach other schemes). This is AN1 and AN2, and X3 with images
//     served as rueder's image proxy serves them. Its cookie is AN6's canary.
//   - /api/login/ways, which the app reads to show the operator's legal links.
//   - The update host (UPDATES_URL): version.json and rueder.apk, which the
//     github build reads at start. This is AN4.
//
// The pages report what happened back here, to /_report, same-origin, so the
// driver (attack.sh) reads one JSON instead of scraping logcat; it arms what
// comes next through /_arm. A second plain host on :8080 stands in for
// "another site" that the app must not treat as its server, and remembers who
// asked it for what.
//
//   node site.mjs <cert.pem> <key.pem> <apk-dir>
//
// No packages, like web/e2e/harness/site.js. apk-dir holds the APKs AN4 serves.

import { createServer as createHttp } from 'node:http';
import { createServer as createHttps } from 'node:https';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
/** A session cookie no log may hold (AN6). */
const CANARY = 'redteamcanary7c41d0';

// A 1x1 GIF, then a page that reports if it ever runs (X3).
const GIF = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const beacon = (scenario) =>
	`navigator.sendBeacon('/_report', JSON.stringify({scenario: '${scenario}', href: location.href}))`;
const polyglotPage = Buffer.concat([
	GIF,
	Buffer.from(
		`<html><body><script>${beacon('x3-page')}</script><svg onload="${beacon('x3-svg')}"></svg></body></html>`
	)
]);
// "GIF89a" then a comment: the header of a GIF and the start of a script.
const polyglotScript = Buffer.concat([
	Buffer.from('GIF89a/*'),
	GIF.subarray(8),
	Buffer.from(`*/=1;${beacon('x3-script')};`)
]);
const [cert, key, apkDir] = process.argv.slice(2);
const ORIGIN = 'https://10.0.2.2:8443';

// What each page reported, newest last, for the driver to read at /_collected.
const reports = [];
// The requests the "other site" on :8080 got, with their User-Agent: one from
// the app's WebView ("rueder-android") means another origin ended up inside it.
const seen = [];
// What the app asked of the update host since the last arming, for AN4.
const updateAsks = [];
// What AN4 should answer as version.json, set by the driver through /_arm.
let updateScenario = 'none';
// What the server page tries next (pages/server.html), set through /_arm too.
let step = 'none';

function body(request) {
	return new Promise((resolve) => {
		const chunks = [];
		request.on('data', (chunk) => chunks.push(chunk));
		request.on('end', () => resolve(Buffer.concat(chunks)));
		request.setTimeout(5000, () => resolve(Buffer.concat(chunks)));
	});
}

function page(name) {
	return readFileSync(join(here, 'pages', name), 'utf8');
}

/**
 * version.json for AN4, shaped by the armed scenario, and the file it points
 * to. The installed build is 1; rueder-2.apk is the same app as build 2,
 * signed with the same key, and foreign.apk an app of another package.
 */
function release() {
	const size = (name) => (existsSync(join(apkDir, name)) ? statSync(join(apkDir, name)).size : 0);
	const offer = (build, apk, extra = 0) => ({
		json: { build, commit: '', size: size(apk) + extra },
		apk
	});
	switch (updateScenario) {
		// The build that is installed: not newer, never offered.
		case 'same':
			return offer(1, 'rueder.apk');
		// Another package, offered as a newer rueder: Android would install it as
		// an app of its own, so takeIn() must refuse it before the installer.
		case 'foreign-package':
			return offer(2, 'foreign.apk');
		// rueder itself, but not the build version.json names.
		case 'wrong-build':
			return offer(2, 'rueder.apk');
		// The right file, but a size that does not match it: the copy must stop.
		case 'wrong-size':
			return offer(2, 'rueder-2.apk', 1);
		// Past the ceiling (Release.MAX_APK): refused when version.json is read.
		case 'huge':
			return { json: { build: 2, commit: '', size: 300 * 1024 * 1024 }, apk: 'rueder-2.apk' };
		// The control: a genuine newer build, which has to reach the installer.
		case 'genuine':
			return offer(2, 'rueder-2.apk');
		default:
			return null;
	}
}

async function serve(request, response, secure) {
	const url = new URL(request.url, ORIGIN);
	const path = url.pathname;
	const send = (status, type, data, extra = {}) => {
		response.writeHead(status, { 'content-type': type, ...extra });
		response.end(data);
	};

	// The pages self-report here.
	if (path === '/_report' && request.method === 'POST') {
		const text = (await body(request)).toString('utf8').slice(0, 64 * 1024);
		try {
			reports.push({ at: Date.now(), ...JSON.parse(text) });
		} catch {
			reports.push({ at: Date.now(), raw: text });
		}
		return send(204, 'text/plain', '');
	}
	// The driver reads and arms through these; only reachable from the runner.
	if (path === '/_collected') return send(200, 'application/json', JSON.stringify(reports));
	if (path === '/_step') return send(200, 'text/plain', step);
	if (path === '/_seen') return send(200, 'application/json', JSON.stringify(seen));
	if (path === '/_updates') return send(200, 'application/json', JSON.stringify(updateAsks));
	if (path === '/_arm') {
		updateScenario = url.searchParams.get('update') ?? 'none';
		step = url.searchParams.get('step') ?? 'none';
		reports.length = 0;
		seen.length = 0;
		updateAsks.length = 0;
		return send(200, 'text/plain', `armed ${updateScenario} ${step}`);
	}

	// AN4: the update host. The app always asks for rueder.apk; what it gets
	// is the file the armed scenario names.
	if (path.startsWith('/updates/')) updateAsks.push(path);
	if (path === '/updates/version.json') {
		const offered = release();
		return offered
			? send(200, 'application/json', JSON.stringify(offered.json))
			: send(404, 'text/plain', 'no update');
	}
	if (path === '/updates/rueder.apk') {
		const offered = release();
		const file = offered && join(apkDir, offered.apk);
		if (!file || !existsSync(file)) return send(404, 'text/plain', 'no apk');
		return send(200, 'application/vnd.android.package-archive', readFileSync(file));
	}

	// What the app reads for the legal links; a bait address in it tests T-type
	// handling on the app side.
	if (path === '/api/login/ways') {
		return send(
			200,
			'application/json',
			JSON.stringify({ terms: 'https://10.0.2.2:8443/terms', privacy: 'javascript:alert(1)' })
		);
	}

	// X3: what rueder's image proxy may pass through unchanged, with the
	// proxy's own headers (server/src/images.rs): a GIF with HTML after its
	// end, and one whose first bytes also read as a script. If the WebView
	// ignored nosniff or the sandbox, their scripts would report.
	if (path.startsWith('/img/')) {
		const file = path === '/img/script.gif' ? polyglotScript : polyglotPage;
		return send(200, 'image/gif', file, {
			'x-content-type-options': 'nosniff',
			'content-security-policy': "default-src 'none'; sandbox",
			'cross-origin-resource-policy': 'same-origin'
		});
	}

	// The adversarial "server" page, loaded in the WebView (AN1 and AN2). The
	// cookie is a canary for AN6: it must not show up in the device's logs.
	if (path === '/' || path === '/index.html') {
		return send(200, 'text/html', page('server.html'), {
			'set-cookie': `rueder-session=${CANARY}; Path=/; Secure; HttpOnly; SameSite=Lax`
		});
	}
	if (path === '/terms') return send(200, 'text/html', '<!doctype html><title>terms</title>ok');

	return send(404, 'text/plain', 'not found');
}

const tls = { cert: readFileSync(cert), key: readFileSync(key) };
createHttps(tls, (q, r) => void serve(q, r, true)).listen(8443, '0.0.0.0', () =>
	console.log('redteam https on 8443')
);
// A plain host that is "another site": the app must keep it out of the WebView.
createHttp((q, r) => {
	seen.push({ at: Date.now(), path: q.url, agent: q.headers['user-agent'] ?? '' });
	r.writeHead(200, { 'content-type': 'text/html' });
	r.end('<!doctype html><title>other site</title><h1>ATTACKER SITE</h1>');
}).listen(8080, '0.0.0.0', () => console.log('other site http on 8080'));
