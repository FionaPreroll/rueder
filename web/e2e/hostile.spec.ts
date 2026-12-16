// A hostile feed, read in the browser (red team, X1): whatever its articles
// carry, nothing runs, nothing loads from elsewhere, the article holds only
// what the cleaning lets through, and the Content-Security-Policy is never
// needed. Three general checks rather than one per attack, so that a new
// attack in the feed (harness/site.js, `attacks`) needs nothing here.

import { expect, test, type Page } from '@playwright/test';
import { articles, foreignRequests, logIn, node, subscribe } from './harness/helpers.ts';

/**
 * What server/src/cleaning.rs lets through and sets itself, and what the page
 * sets on an image that opens bigger (ArticleBody.svelte).
 */
const TAGS = new Set(
	(
		'a abbr b bdi bdo blockquote br caption cite code col colgroup dd del details dfn div dl dt ' +
		'em figcaption figure h1 h2 h3 h4 h5 h6 hr i img ins kbd li mark ol p pre q rp rt ruby s samp ' +
		'small span strike strong sub summary sup table tbody td tfoot th thead time tr tt u ul var wbr'
	).split(' ')
);
const ATTRIBUTES: Record<string, string[]> = {
	'*': ['dir', 'lang', 'title'],
	a: ['href', 'rel', 'target'],
	img: ['src', 'alt', 'width', 'height', 'loading', 'class', 'role', 'tabindex', 'aria-haspopup'],
	ol: ['start'],
	td: ['colspan', 'rowspan'],
	th: ['colspan', 'rowspan'],
	time: ['datetime']
};

/** Watches the page for an alert and for anything the Content-Security-Policy had to stop. */
async function watch(page: Page) {
	const alerts: string[] = [];
	page.on('dialog', async (dialog) => {
		alerts.push(dialog.message());
		await dialog.dismiss();
	});
	await page.addInitScript(() => {
		const stopped: string[] = [];
		(window as unknown as { stopped: string[] }).stopped = stopped;
		document.addEventListener('securitypolicyviolation', (event) => {
			// The style attribute of SvelteKit's announcer (CLAUDE.md), reported
			// while its markup is parsed, before it is an element of the page. One
			// in an article would fail the check of the article's attributes.
			if (event.violatedDirective === 'style-src-attr' && !(event.target instanceof Element))
				return;
			stopped.push(`${event.violatedDirective} ${event.blockedURI} ${event.sample}`);
		});
	});
	return {
		alerts,
		stopped: () => page.evaluate(() => (window as unknown as { stopped: string[] }).stopped)
	};
}

/** What in the open article the cleaning would not have let through. */
function strangers(page: Page) {
	return page.locator('.article-body').evaluate(
		(body, [tags, attributes]) => {
			const found: string[] = [];
			for (const element of body.querySelectorAll('*')) {
				const tag = element.localName;
				if (!tags.includes(tag)) found.push(`<${tag}>`);
				for (const { name, value } of element.attributes) {
					if (![...attributes['*'], ...(attributes[tag] ?? [])].includes(name))
						found.push(`<${tag} ${name}>`);
					else if (['href', 'src'].includes(name) && !/^(https?:\/\/|\/img\/)/.test(value))
						found.push(`<${tag} ${name}="${value}">`);
				}
			}
			return found;
		},
		[[...TAGS], ATTRIBUTES] as const
	);
}

/** Everything that went wrong on a page so far: alerts, foreign requests, what the policy stopped. */
async function harm(page: Page, watched: Awaited<ReturnType<typeof watch>>, foreign: string[]) {
	return { alerts: watched.alerts, foreign, stopped: await watched.stopped() };
}

const HARMLESS = { alerts: [], foreign: [], stopped: [] };

test.describe.configure({ mode: 'serial' });

test('a hostile feed runs nothing, loads nothing from elsewhere, and keeps to the cleaning', async ({
	page
}) => {
	const watched = await watch(page);
	const foreign = foreignRequests(page);
	await logIn(page, 'hostile');
	await subscribe(page, 'hostile', 'Hostile Gazette');
	await node(page, 'Hostile Gazette').click();
	await expect(articles(page).first()).toContainText('Hostile 20');
	const count = await articles(page).count();

	// Every article opened in turn, the newest first.
	for (let n = count; n >= 1; n--) {
		await page.keyboard.press('j');
		await expect(page.locator('.article-body')).toContainText(`Case ${n}.`);
		expect(await strangers(page), `case ${n}`).toEqual([]);
	}
	// The articles' audio is from its source, and would load only after a click.
	expect(await harm(page, watched, foreign)).toEqual(HARMLESS);
});

test('the feed, reported, shows on the status page without harm', async ({ page, browser }) => {
	await logIn(page, 'hostile');
	await node(page, 'Hostile Gazette').hover();
	await page.getByRole('button', { name: /^Actions for the feed Hostile Gazette/ }).click();
	await page.getByRole('menuitem', { name: 'Report the feed …' }).click();
	await page.locator('label', { hasText: 'Spam' }).click();
	await page.getByRole('button', { name: 'Send the report' }).click();
	await expect(page.getByRole('status')).toContainText('The report reached the operator');

	const admin = await (await browser.newContext()).newPage();
	const watched = await watch(admin);
	const foreign = foreignRequests(admin);
	await logIn(admin, 'login');
	await admin.getByRole('button', { name: 'Logged in as login' }).click();
	await admin.getByRole('menuitem', { name: 'Server status' }).click();
	const status = admin.getByRole('dialog', { name: 'Server status' });
	await expect(status).toContainText('Hostile Gazette');
	expect(await harm(admin, watched, foreign)).toEqual(HARMLESS);
});
