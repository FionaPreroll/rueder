// The server lets a fixed list of tags through into the text of an article
// (`TAGS` in server/src/cleaning.rs), and Tailwind's reset takes the browser's
// own form from many of them. Every tag on that list gets its form from a rule
// under `.article-body` in layout.css, or stands below with the reason it needs
// none, so a tag added on the server does not show unformed on the page.

import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

// From the root of web/, where Vitest runs.
const cleaning = readFileSync('../server/src/cleaning.rs', 'utf8');
const css = readFileSync('src/routes/layout.css', 'utf8');

/** The tags the server lets through, as `TAGS` lists them. */
function allowed(): string[] {
	const list = /const TAGS: \[&str; (\d+)\] = \[([^\]]*)\]/.exec(cleaning);
	if (!list) throw new Error('found no `const TAGS: [&str; n] = [...]` in server/src/cleaning.rs');
	const tags = [...list[2].matchAll(/"([a-z0-9]+)"/g)].map(([, tag]) => tag);
	expect(tags.length, 'the tags read are as many as TAGS says it has').toBe(Number(list[1]));
	return tags;
}

/** The tags that rules under `.article-body` name, as in `.article-body :where(p, ul)`. */
function formed(): Set<string> {
	const tags = new Set<string>();
	for (const [, list] of css.matchAll(/\.article-body :where\(([^)]*)\)/g))
		for (const tag of list.split(',')) tags.add(tag.trim());
	return tags;
}

/** The tags that need no rule of their own, and why. */
const unformed: Record<string, string> = {
	b: 'Tailwind’s reset keeps it bold (`bolder`)',
	strong: 'Tailwind’s reset keeps it bold (`bolder`)',
	small: 'Tailwind’s reset keeps it smaller (80 %)',
	sub: 'Tailwind’s reset keeps it lowered and small',
	sup: 'Tailwind’s reset keeps it raised and small',
	abbr: 'Tailwind’s reset underlines it, dotted, where it has a title',
	kbd: 'the base layer of layout.css gives every `kbd` its form',
	i: 'the browser sets it in italics, which the reset leaves',
	em: 'the browser sets it in italics, which the reset leaves',
	cite: 'the browser sets it in italics, which the reset leaves',
	dfn: 'the browser sets it in italics, which the reset leaves',
	var: 'the browser sets it in italics, which the reset leaves',
	u: 'the browser underlines it, which the reset leaves',
	ins: 'the browser underlines it, which the reset leaves',
	s: 'the browser strikes it through, which the reset leaves',
	strike: 'the browser strikes it through, which the reset leaves',
	del: 'the browser strikes it through, which the reset leaves',
	q: 'the browser puts it in the quotation marks of its language',
	ruby: 'the browser sets the reading above the text',
	rt: 'the browser sets the reading above the text',
	rp: 'the browser hides it where it can show ruby',
	details: 'the browser opens and closes it; its summary has a rule',
	li: 'its list (`ul`, `ol`) gives it its mark and place',
	col: 'part of a table, whose cells have rules',
	colgroup: 'part of a table, whose cells have rules',
	thead: 'part of a table, whose cells have rules',
	tbody: 'part of a table, whose cells have rules',
	tfoot: 'part of a table, whose cells have rules',
	tr: 'part of a table, whose cells have rules',
	div: 'only groups, like a paragraph without space around it',
	span: 'only groups text',
	bdi: 'only sets the direction of its text',
	bdo: 'only sets the direction of its text',
	time: 'only names a time for machines',
	br: 'only breaks the line',
	wbr: 'only allows a break'
};

it('gives every tag the server lets through a form, or a reason it needs none', () => {
	const rules = formed();
	const without = allowed().filter((tag) => !rules.has(tag) && !(tag in unformed));
	expect(without, 'tags of TAGS with neither a rule under .article-body nor a reason').toEqual([]);
});

it('names no tag twice, and none the server does not let through', () => {
	const tags = new Set(allowed());
	const rules = formed();
	expect(Object.keys(unformed).filter((tag) => rules.has(tag))).toEqual([]);
	expect(Object.keys(unformed).filter((tag) => !tags.has(tag))).toEqual([]);
	expect([...rules].filter((tag) => !tags.has(tag) && !['video'].includes(tag))).toEqual([]);
});
