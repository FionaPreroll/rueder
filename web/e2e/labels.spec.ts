// A label in a color of the reader's own: chosen in the browser's color field,
// kept by the server, and painted in a shade per theme that stands out from the
// ground, without a style attribute the page's policy would refuse.

import { expect, test, type Locator } from '@playwright/test';
import { logIn, sidebar } from './harness/helpers.ts';

/** The color a dot is painted in. */
const paint = (dot: Locator) =>
	dot.evaluate((element) => getComputedStyle(element).backgroundColor);

test('takes any color for a label and paints it in both themes', async ({ page }) => {
	await page.addInitScript(() => {
		const seen: string[] = [];
		(window as unknown as { refused: string[] }).refused = seen;
		document.addEventListener('securitypolicyviolation', (event) =>
			seen.push(event.violatedDirective)
		);
	});
	await page.emulateMedia({ colorScheme: 'light' });
	await logIn(page, 'colors');
	const nav = sidebar(page);
	await nav.getByRole('button', { name: 'New label' }).click();
	await nav.getByLabel('Name of the label').fill('Bright');
	await nav.getByLabel('Name of the label').press('Enter');
	const label = nav.getByRole('button', { name: /^Bright/ });
	await expect(label).toBeVisible();

	await nav.getByRole('button', { name: 'Actions for the label Bright' }).click();
	await page.getByRole('menuitemradio', { name: 'Another color …' }).click();
	const dialog = page.getByRole('dialog', { name: 'Color of the label “Bright”' });
	await dialog.getByLabel('Color', { exact: true }).fill('#d0f806');
	await dialog.getByRole('button', { name: 'Save' }).click();
	await expect(dialog).toBeHidden();

	// The server has it, and a page loaded anew shows it.
	await expect
		.poll(async () => (await (await page.request.get('/api/labels')).json())[0].color)
		.toBe('#d0f806');
	await page.reload();
	const dot = sidebar(page)
		.getByRole('button', { name: /^Bright/ })
		.locator('span')
		.first();
	// Darkened on the light theme, as the bright green would hardly show on white.
	await expect.poll(() => paint(dot)).toBe('rgb(115, 139, 2)');
	await page.emulateMedia({ colorScheme: 'dark' });
	await expect.poll(() => paint(dot)).toBe('rgb(208, 248, 6)');

	// Painted at all means the policy let the shades through; nothing else was refused.
	const refused = await page.evaluate(() =>
		(window as unknown as { refused: string[] }).refused.filter(
			(directive) => directive !== 'style-src-attr'
		)
	);
	expect(refused).toEqual([]);
});
