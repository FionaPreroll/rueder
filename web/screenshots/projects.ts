// The pictures that are taken: every view in each language, on a desktop and
// on a phone, light and dark; in Arabic, for a page written from right to left,
// on a light desktop alone. Each combination is a project of its own
// (playwright.screenshots.config.ts) with an account of its own, as reading,
// starring and settings would otherwise show from one project in the next.

/** The version of the operator's terms of use that every account is asked to agree to. */
export const TERMS_VERSION = '2026-11';

const languages = ['en', 'de', 'ar'] as const;
export type Language = (typeof languages)[number];

export interface Shots {
	/** The project's name, also the folder its pictures land in. */
	name: string;
	language: Language;
	phone: boolean;
	theme: 'light' | 'dark';
	/** The account it logs in as. */
	account: string;
}

/** The languages asked for, as `en,de`; all if none are named. */
export function projects(wanted?: string): Shots[] {
	const asked = (wanted || languages.join(',')).split(',').map((language) => language.trim());
	const known = languages.filter((language) => asked.includes(language));
	return known.flatMap((language) =>
		(language === 'ar' ? [false] : [false, true]).flatMap((phone) =>
			(language === 'ar' ? (['light'] as const) : (['light', 'dark'] as const)).map((theme) => {
				const device = phone ? 'phone' : 'desktop';
				return {
					name: `${language}-${device}-${theme}`,
					language,
					phone,
					theme,
					account: `ada-${language}-${device}-${theme}`
				};
			})
		)
	);
}
