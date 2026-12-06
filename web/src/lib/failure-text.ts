// Why a fetch failed or the server refused an address, in the page's language.

import type { FetchError, Reason } from './reader.ts';
import { m } from './i18n/index.ts';

/** "The site answers 404", "The site takes too long". */
export function failureText(error: FetchError) {
	const failures = m.status.fetcher.failures;
	return error.failure === 'status' ? failures.status(error.status) : failures[error.failure];
}

/** "That is not the address of a web page or a feed", or why it could not be fetched. */
export function reasonText(reason: Reason) {
	if (reason === 'address') return m.subscribe.notAddress;
	if (reason === 'blocked') return m.nav.blocked;
	return failureText(reason);
}
