// The English texts. This catalog sets the shape every other language follows
// (see Messages); a text with values is a function of them.

import { formatNumber as n, plural } from './intl.ts';

const articles = (count: number) =>
	`${n(count)} ${plural(count, { one: 'article', other: 'articles' })}`;

const en = {
	/** The language's own name, for the language picker. */
	languageName: 'English',

	articles,

	common: {
		close: 'Close',
		cancel: 'Cancel',
		save: 'Save',
		delete: 'Delete',
		edit: 'Edit'
	},

	nav: {
		subscribe: 'Subscribe',
		home: 'Home',
		all: 'All items',
		unreadItems: 'Unread items',
		starred: 'Starred items',
		hidden: 'Hidden by filters',
		subscriptions: 'Subscriptions',
		newFolder: 'New folder',
		groupedFolder: 'New folder',
		folderName: 'Name of the folder',
		renameFolder: 'Rename',
		removeFolder: 'Remove the folder, keep what is in it',
		folderActions: (title: string) => `Actions for the folder ${title}`,
		feedName: 'Name of the feed',
		feedNameHint: 'Empty for the feed’s own name',
		renameFeed: 'Rename',
		unsubscribe: 'Unsubscribe',
		toUnsubscribe: 'Unsubscribe …',
		toMove: 'Move …',
		moveTitle: (title: string) => `Move “${title}” to`,
		reportFeed: 'Report the feed …',
		feedInfo: 'Feed info …',
		feedActions: (title: string) => `Actions for the feed ${title}`,
		unsubscribeTitle: 'Unsubscribe?',
		unsubscribeText: (title: string) =>
			`Unsubscribe from “${title}”? What you read and starred there is lost.`,
		openFolder: 'Open folder',
		closeFolder: 'Close folder',
		openSidebar: 'Show the sidebar',
		closeSidebar: 'Hide the sidebar',
		search: 'Search',
		searchPlaceholder: 'Search these articles',
		clearSearch: 'Clear the search',
		settings: 'Settings',
		accountSettings: 'Account settings',
		shortcuts: 'Keyboard shortcuts',
		live: 'Live',
		liveOn: 'New articles arrive by themselves. Click to pause.',
		liveOff: 'Paused. Click to let new articles arrive again.',
		paused: 'Paused',
		account: (name: string) => `Logged in as ${name}`,
		logout: 'Log out',
		appSettings: 'Server and app updates',
		install: 'Install as an app',
		installSafari:
			'To install rueder as an app: File › Add to Dock on a Mac, Share › Add to Home Screen on an iPhone or iPad.',
		unread: (count: number) => `${n(count)} unread`,
		hiddenCount: (count: number) => `${n(count)} hidden by filters`,
		fetchFailed: (reason: string) => `The last fetch failed: ${reason}`,
		waiting: 'Not fetched yet',
		blocked: 'Blocked by the operator of this rueder',
		moveHint: 'Drag to sort, or press Alt with the arrow keys',
		resizeSidebar: 'How wide the sidebar is: drag, or use the arrow keys',
		tooDeep: (levels: number) => `Folders nest ${levels} levels deep at most.`
	},

	toolbar: {
		refresh: 'Refresh',
		showAll: 'All items',
		showUnread: 'Unread only',
		show: 'Show',
		newestFirst: 'Newest first',
		oldestFirst: 'Oldest first',
		markAllRead: 'Mark all as read',
		markOptions: 'More ways to mark as read',
		phoneMenu: (shown: string) => `View, showing: ${shown}`,
		/** The button of a phone that opens the ways to mark as read. */
		markMenu: 'Mark as read …',
		markEverything: 'All items',
		markOlderDay: 'Items older than a day',
		markOlderWeek: 'Items older than a week',
		listView: 'List view',
		expandedView: 'Expanded view',
		splitView: 'Three panes: tree, list and article',
		magazineView: 'Magazine',
		previous: 'Previous item',
		next: 'Next item',
		newArticles: (count: number) =>
			`${n(count)} new ${plural(count, { one: 'article', other: 'articles' })}`
	},

	list: {
		empty: 'No articles here.',
		emptyUnread: 'Nothing unread here.',
		emptySearch: 'No article matches the search.',
		found: (count: number, more: boolean, words: string) =>
			`${n(count)}${more ? '+' : ''} ${plural(count, { one: 'article', other: 'articles' })} with “${words}”`,
		searchAll: 'Search all feeds',
		feedFailing:
			'rueder tries again later, and waits longer after each failure or as long as the site asks. If it keeps failing, the feed may have moved.',
		hiddenNote: 'Your filter rules hid these articles. Open one to see which rule it was.',
		toRules: 'Filter rules',
		emptyFeed: 'This feed has no articles yet.',
		waitingFeed:
			'This feed has not been fetched yet. Its articles come with the next round of fetching, within a few minutes.',
		showAll: 'Show all items',
		more: 'Show more',
		star: 'Add star',
		unstar: 'Remove star',
		keepUnread: 'Keep unread',
		openOriginal: 'Open the original',
		/** What the feed's name under an article's title does: it stays in rueder. */
		showFeed: 'Show all articles of this feed in rueder',
		from: 'from',
		by: (author: string) => `by ${author}`,
		updated: 'updated',
		/** The headline was rewritten and the text left alone. */
		updatedHeadline: 'new headline',
		updatedTitle: (count: number) =>
			`Changed since it was first fetched; ${n(count)} earlier ${plural(count, { one: 'version', other: 'versions' })}`,
		updatedHeadlineTitle: (count: number) =>
			`Its headline was rewritten, its text is as it was; ${n(count)} earlier ${plural(count, { one: 'version', other: 'versions' })}`,
		compare: 'Compare versions',
		hiddenBy: (rule: string) => `Hidden by the rule: ${rule}`,
		/** This rueder keeps the article's line, but its text only for so long. */
		textDropped: 'This server no longer keeps the text of this article, as it is old.',
		textDroppedOriginal: 'Read it at its source',
		loading: 'Loading the text …',
		loadingList: 'Loading …',
		toTop: 'Back to the top',
		pick: 'Pick an article to read it here.',
		resizeList: 'How wide the list is: drag, or use the arrow keys',
		closeArticle: 'Close the article',
		blockedFeed:
			'The operator of this rueder blocked this feed. It is not fetched, and its articles are not shown.',
		articleActions: 'More actions for the article',
		articleInfo: 'Article info …',
		articleSource: 'Source …',
		ruleFromArticle: 'Create a filter rule …',
		reportArticle: 'Report the article …'
	},

	report: {
		feedTitle: 'Report the feed',
		articleTitle: 'Report the article',
		text: (title: string) =>
			`The operator of this rueder sees that “${title}” was reported, why and what you write, but not who reported it. They decide whether to block it for everyone.`,
		reason: 'Why',
		reasons: {
			illegal: 'Against the law',
			copyright: 'Somebody else’s work',
			malicious: 'Malware, phishing or fraud',
			spam: 'Spam',
			other: 'Something else'
		},
		note: 'What you would like to add (optional)',
		left: (count: number) => `${n(count)} characters left`,
		send: 'Send the report',
		sending: 'Sending …',
		sent: 'Thank you. The report reached the operator of this rueder.',
		tooMany: 'You sent many reports lately. Try again later.',
		unreachable: 'The report did not reach the server. Try again later.'
	},

	feedInfo: {
		title: 'Feed info',
		text: (title: string) =>
			`What this rueder knows of “${title}” and how it fetches it. If the feed does not work, copy it into your message to the operator.`,
		number: 'Number',
		name: 'Name',
		address: 'Feed address',
		site: 'Website',
		noSite: 'None',
		agent: 'Fetched as',
		agents: { rueder: 'rueder', browser: 'Browser' },
		every: 'Fetched every',
		fetched: 'Last fetch',
		succeeded: 'Last fetch that worked',
		failed: 'Last error',
		next: 'Next fetch',
		blocked: 'None, the operator blocked the feed',
		articles: 'Articles so far',
		heldBack: 'New articles left out (limit per day)',
		never: 'Never',
		fetchAs: 'Fetch it as',
		fetchAsHint:
			'For everyone who reads the feed. As a browser for sites that turn rueder away. It is fetched again at once.',
		notSwitched: 'That did not work. Try again later.',
		atMost: 'At most every',
		noLimit: 'No limit',
		atMostHint:
			'For everyone who reads the feed, for sites that complain of too many requests (429): it is never fetched more often, however much it publishes.',
		copy: 'Copy',
		copied: 'Copied',
		loading: 'Loading …',
		unreachable: 'The server did not answer. Try again later.'
	},

	articleInfo: {
		title: 'Article info',
		text: (title: string) =>
			`What this rueder knows of “${title}” and its versions. If something about it looks wrong, copy it into your message to the operator.`,
		feed: 'Feed',
		feedNumber: 'Feed number',
		number: 'Number in the feed',
		name: 'Title',
		id: 'Id in the feed',
		link: 'Link',
		noLink: 'None',
		published: 'Published',
		fetched: 'First fetched',
		changed: 'Last changed',
		never: 'Never',
		changedAt: (when: string, what: string) => `${when} (${what})`,
		what: { title: 'the title', text: 'the text', both: 'the title and the text' },
		version: 'Version',
		kept: 'Versions kept',
		textLabel: 'Text',
		textDropped: 'No longer kept, as it is old',
		copy: 'Copy',
		copied: 'Copied',
		loading: 'Loading …',
		unreachable: 'The server did not answer. Try again later.'
	},
	articleSource: {
		title: 'Source of the article',
		text: 'The article as HTML, as this rueder keeps it after cleaning it, or as the feed sent it. Links and pictures keep their own addresses here, so a tracking parameter that is left shows.',
		show: 'Show',
		kinds: { cleaned: 'Cleaned', original: 'As the feed sent it' },
		noText: 'This server no longer keeps the text of this article.',
		noOriginal: 'This server no longer keeps what the feed sent.',
		copy: 'Copy',
		copied: 'Copied',
		loading: 'Loading …',
		unreachable: 'The server did not answer. Try again later.'
	},

	media: {
		title: 'Attachments',
		play: 'Play',
		image: 'Image',
		zoomIn: 'Zoom in',
		zoomOut: 'Zoom out'
	},

	connection: {
		reconnecting: 'Reconnecting …',
		unreachable: (since: string) => `The server has not answered since ${since}.`,
		offline: (since: string) => `No network since ${since}.`,
		retry: 'Try again now',
		unsent: (count: number) =>
			plural(count, { one: '1 change is waiting.', other: `${n(count)} changes are waiting.` })
	},

	notice: {
		unreachable: 'The server does not answer. What you see may be out of date.',
		notSaved: 'The server did not take your last change. It was undone here.',
		tooManyUnsent: 'So many changes wait for the server that this one was taken back.'
	},

	login: {
		title: 'Log in to rueder',
		about:
			'A feed reader: it fetches what the sites you follow publish and shows what you have not read yet.',
		name: 'Name',
		password: 'Password',
		submit: 'Log in',
		checking: 'One moment …',
		wrong: 'Wrong name or password.',
		codeNeeded:
			'This account has a second factor. Enter the code your app shows or a recovery code, or log in with a passkey.',
		wrongCode: 'That code is not right. Codes change every 30 seconds.',
		code: 'Code',
		codeNote: 'The six digits from your authenticator app, or one of your recovery codes.',
		tooMany: (minutes: number) =>
			`Too many wrong tries. Try again in ${n(minutes)} ${plural(minutes, { one: 'minute', other: 'minutes' })}.`,
		unreachable: 'The server does not answer. Try again in a moment.',
		retry: 'Try again',
		or: 'or',
		oidc: 'Log in with single sign-on',
		passkey: 'Log in with a passkey',
		passkeyCancelled: 'No passkey was used. Try again, or log in with name and password.',
		passkeyFailed: 'This browser or device cannot use a passkey here.',
		passkeyWrong: 'This passkey belongs to no account here.',
		oidcFailed: 'The login through single sign-on did not work. Try again.',
		oidcDenied: 'The login through single sign-on was cancelled.',
		oidcUnknown: 'No account here belongs to that login. Ask whoever runs this rueder to link it.',
		disabled: 'This account is disabled. Ask whoever runs this rueder why.',
		unconfirmed:
			'This account waits for its email address to be confirmed. Open the link in the mail, or have it sent again.',
		resend: 'Send the link again',
		resent: 'The link is on its way again. Look in your mail, and in its spam folder too.',
		resendWrong: 'Enter the name and the password of the account to have the link sent again.',
		forgot: 'Forgot your password?',
		removed: 'Your account is deleted, with everything that was yours.',
		note: 'There is no sign-up. Accounts are made by whoever runs this rueder.'
	},

	legal: {
		imprint: 'Imprint',
		privacy: 'Privacy policy',
		terms: 'Terms of use',
		agree: { before: 'I agree to the ', link: 'terms of use', after: '.' },
		changed: 'The terms of use have changed',
		changedIntro: 'Please read the new terms of use. To go on using rueder, agree to them.',
		read: 'Read the terms of use',
		accept: 'I agree',
		decline: 'Log out',
		notSaved: 'That did not work. Try again in a moment.'
	},

	register: {
		title: 'Make an account',
		invited: 'You were invited to this rueder. Pick a name and a password.',
		again: 'The password once more',
		passwordRule: (characters: number) => `At least ${n(characters)} characters.`,
		mismatch: 'The two passwords differ.',
		submit: 'Make the account',
		solving: 'Checking this browser …',
		toRegister: 'Make an account',
		toLogin: 'Log in to an account you have',
		closed: 'Nobody can register here without an invitation.',
		inviteGone: 'This invitation cannot be used any more. Ask for a new one.',
		full: 'There is no room for another account here.',
		today: 'Enough accounts were made here for one day. Try again tomorrow.',
		captcha: 'The check of this browser did not go through. Try again.',
		taken: 'There is an account with this name already.',
		terms: 'Agree to the terms of use to make an account.',
		invalid: 'The server does not take this name or this password.',
		email: 'Email address',
		emailOptional: 'Email address (optional)',
		emailNote: 'You get a link to confirm it.',
		emailRequiredNote:
			'You get a link to confirm it; the account can log in once you have opened it.',
		emailInvalid: 'Enter an email address mail can go to.',
		unsent: 'The link could not be mailed, so no account was made. Try again later.',
		tooMany: (minutes: number) =>
			`Too many tries. Try again in ${n(minutes)} ${plural(minutes, { one: 'minute', other: 'minutes' })}.`,
		awaitingTitle: 'Check your mail',
		awaiting: (address: string, hours: number) =>
			`The account is made. A link went to ${address}: open it within ${n(hours)} hours, then log in.`
	},

	forgot: {
		title: 'Forgot your password?',
		intro:
			'Give your name or email address. A link to set a new password goes to the confirmed address.',
		field: 'Name or email address',
		submit: 'Send the link',
		asked: (minutes: number) =>
			`If there is such an account with a confirmed address, a link is on its way to it, good for ${n(minutes)} minutes. Look in the spam folder too.`,
		tooMany: (minutes: number) =>
			`Asked too often. Try again in ${n(minutes)} ${plural(minutes, { one: 'minute', other: 'minutes' })}.`,
		back: 'Back to the login'
	},

	reset: {
		title: 'Set a new password',
		intro: 'Every browser and device of the account is logged out.',
		fresh: 'New password',
		again: 'New password again',
		submit: 'Set the password',
		mismatch: 'The two do not match.',
		gone: 'This link no longer works. Ask for a new one.',
		invalid: 'The server did not take that password.',
		done: 'The password is set. Log in with it.',
		cancel: 'Cancel'
	},

	email: {
		title: 'Email address',
		intro: 'rueder mails you only about your account.',
		current: 'Your address',
		none: 'The account has no address.',
		pending: (address: string, hours: number) =>
			`A link went to ${address}. The address counts once it is opened, within ${n(hours)} hours; until then the one before stays.`,
		address: 'New address',
		password: 'Your password',
		passwordNote: 'So that nobody else who has this browser sends your mail elsewhere.',
		code: 'Code of the second factor',
		submit: 'Send the link',
		sent: 'The link is on its way. Look in your mail, and in its spam folder too.',
		remove: 'Remove the address',
		removeIntro:
			'Without an address nothing is mailed to you. The account stays as it is otherwise.',
		removed: 'The address is removed.',
		wrong: 'The password or the code is not right.',
		codeNeeded: 'This account has a second factor. Enter its code as well.',
		loginAgain:
			'Your account has no password and no second factor yet. Log in again, then give the address within ten minutes.',
		invalid: 'Enter an email address mail can go to.',
		same: 'That is the address the account has.',
		required: 'Every account on this rueder needs an address; it can be changed, not removed.',
		busy: (minutes: number) =>
			`Too many tries or mails. Try again in ${n(minutes)} ${plural(minutes, { one: 'minute', other: 'minutes' })}.`,
		unsent: 'The mail could not be sent. Try again later.',
		unreachable: 'The server does not answer. Nothing was changed.',
		askTitle: 'Add an email address',
		askIntro:
			'Every account on this rueder needs an email address now. Give yours, and open the link that is mailed to it.',
		askWaiting:
			'Once you open the link, this goes away by itself. Did nothing come? Send it again, or to another address.',
		logOut: 'Log out',
		confirmed: (address: string) => `The address ${address} is confirmed.`,
		confirmedLogIn: 'The account is ready: log in.',
		gone: 'This link cannot be used any more: it was used, a newer one was sent, or it is more than a day old.',
		taken: 'Another account has this address meanwhile.',
		confirmUnreachable: 'The server does not answer. Open the link again in a moment.',
		close: 'Close'
	},

	invites: {
		intro:
			'A link lets somebody make an account on this rueder. It is shown once, here, when you make it.',
		left: (count: number) =>
			count === 0
				? 'You have no invitations to give.'
				: `You can invite ${n(count)} more ${plural(count, { one: 'person', other: 'people' })}.`,
		admin: 'As an admin you can always invite.',
		uses: 'For how many accounts',
		make: 'Make a link',
		noneLeft: 'You have no invitations left for that many.',
		failed: 'That did not work. Try again in a moment.',
		link: 'The link, to pass on now',
		copy: 'Copy',
		copied: 'Copied',
		goodFor: (days: number) =>
			`A link is good for ${n(days)} ${plural(days, { one: 'day', other: 'days' })}.`,
		yours: 'Your links',
		none: 'You have made no links yet.',
		used: (uses: number, of: number) => `${n(uses)} of ${n(of)} used`,
		until: (when: string) => `good until ${when}`,
		ran: (when: string) => `ran out ${when}`,
		usedUp: 'used up',
		revoked: 'taken back',
		revoke: 'Take back',
		revokeLink: (made: string) => `Take back the link made ${made}`
	},

	home: {
		newIn: 'New in your subscriptions',
		allRead: 'You have read everything. New articles show up here as they arrive.',
		recentlyStarred: 'Recently starred',
		noStars: 'Nothing starred yet. Press s on an article.',
		problems: 'Feeds with problems',
		tips: 'Tips',
		tipKeys: 'Press ? for all keyboard shortcuts; j and k go through the articles.',
		tipDrag: 'Drag feeds and folders in the sidebar to sort them.',
		tipFilters: 'Filter rules in the settings hide articles by keyword or author.',
		showFeed: (title: string) => `Show ${title}`
	},

	versions: {
		title: 'Versions of this article',
		current: 'Current version',
		version: (rev: number) => `Version ${rev}`,
		fetched: (when: string) => `fetched ${when}`,
		compareWith: 'Compare the current version with',
		legendAdded: 'added',
		legendRemoved: 'removed',
		titleWas: 'The title was:',
		same: 'The text of this version is the same as the current one.',
		sameWords: 'The words are the same; pictures or links changed.',
		markup: 'The words, pictures and links are the same; only how the text is laid out changed.',
		pictures: 'Pictures that changed',
		noPicture: 'None',
		address: 'Address of the picture',
		links: 'Links that changed'
	},

	/** The account itself: how it logs in, what it holds, and ending it. */
	account: {
		title: 'Account settings',
		tabs: {
			password: 'Password',
			email: 'Email',
			security: 'Security',
			apps: 'Apps',
			invites: 'Invitations',
			move: 'Move',
			privacy: 'Privacy',
			remove: 'Delete account'
		},
		password: {
			title: 'Change the password',
			/** For an account that logs in through single sign-on and has none yet. */
			titleFirst: 'Set a password',
			intro:
				'A new password logs out every other browser and device and revokes all app passwords.',
			introFirst:
				'With a password, this account can log in with its name too, not only through single sign-on.',
			current: 'Current password',
			fresh: 'New password',
			again: 'New password again',
			submit: 'Change the password',
			submitFirst: 'Set the password',
			done: 'The password is changed. Every other browser and device is logged out, and app passwords are revoked.',
			doneFirst: 'The password is set.',
			mismatch: 'The two do not match.',
			code: 'Code of the second factor',
			wrong: 'The current password or the code is not right.',
			codeNeeded:
				'This account has a second factor. Enter a code of your authenticator app or a recovery code as well, or confirm with a passkey.',
			loginAgain:
				'Your account has no password and no second factor yet. Log in again, then set the password within ten minutes.',
			invalid: (characters: number) =>
				`The server did not take that password. At least ${n(characters)} characters.`,
			busy: (minutes: number) =>
				`Too many wrong tries. Try again in ${n(minutes)} ${plural(minutes, { one: 'minute', other: 'minutes' })}.`,
			unreachable: 'The server does not answer. The password is unchanged.'
		},
		settingsNote: 'Appearance, reading, filter rules and the keyboard are under Settings.'
	},

	settings: {
		title: 'Settings',
		tabs: {
			look: 'Appearance',
			reading: 'Reading',
			rules: 'Filter rules',
			keys: 'Keyboard'
		},
		accountNote:
			'Password, second factor, apps and invitations are under Account settings, in the menu of your account.',
		theme: 'Theme',
		themes: { system: 'Like the system', light: 'Light', dark: 'Dark' },
		accent: 'Accent color',
		accents: {
			red: 'Red',
			blue: 'Blue',
			green: 'Green',
			orange: 'Orange',
			purple: 'Purple',
			graphite: 'Graphite'
		},
		density: 'Density of the list',
		densities: { compact: 'Compact', comfortable: 'Comfortable' },
		/** Where the sidebar is: at the start of the reading direction or at its end, named as they look in this language. */
		sidebarSide: 'Sidebar',
		sidebarSides: { start: 'Left', end: 'Right' },
		textSize: 'Text size of articles, on this device',
		textSizes: { small: 'Small', medium: 'Medium', large: 'Large' },
		readingFont: 'Font of articles',
		readingFonts: { sans: 'Sans-serif', serif: 'Serif' },
		counters: 'Unread counts',
		counterStyles: { parens: 'In parentheses', badge: 'As badges' },
		language: 'Language',
		languageAuto: 'Like the browser',
		view: 'View',
		views: { list: 'List', expanded: 'Expanded', split: 'Three panes', magazine: 'Magazine' },
		markOnScroll: 'Mark articles as read while scrolling past them in the expanded view',
		teasers: 'Show the first words of the text after the title in the list',
		wakeLock: 'Keep the screen on while rueder is open',
		wakeLockMissing: 'This browser cannot keep the screen on.',
		note: 'Changes apply at once and are saved with your account, so they follow you to every device.',
		noteDemo: 'Changes apply at once and stay in this browser.',
		apps: {
			intro:
				'Other feed reader apps can use your account through the Google Reader API. Each gets an app password of its own, which you can revoke at any time.',
			none: 'No app is set up yet.',
			made: (when: string) => `set up ${when}`,
			used: (when: string) => `last used ${when}`,
			unused: 'not used yet',
			revoke: 'Revoke',
			revokeName: (name: string) => `Revoke the app password ${name}`,
			revokeTitle: 'Revoke the app password?',
			revokeText: (name: string) =>
				`Revoke the app password “${name}”? The app can no longer log in with it.`,
			add: 'Set up an app',
			full: (max: number) =>
				`An account has at most ${n(max)} app passwords. Revoke one to set up another app.`,
			choose: 'Which app do you want to use?',
			website: (app: string) => `Website of ${app}`,
			other: 'Another app',
			otherHint: 'Any app that offers the Google Reader API or FreshRSS.',
			platforms: {
				apple: 'Mac, iPhone and iPad',
				android: 'Android'
			},
			name: 'Name of the app password',
			password: 'Your password',
			code: 'Code of your authenticator app, or a recovery code',
			create: 'Create the app password',
			creating: 'One moment …',
			back: 'Back',
			how: {
				netnewswire:
					'In NetNewsWire, open Settings, then Accounts, add an account (on the Mac with +) and choose FreshRSS. Enter the name below as Login (on iPhone and iPad: Username or Email), the app password as Password and the server address as API URL.',
				readyou:
					'In Read You, open Settings, Accounts, Add accounts, and choose Google Reader. Enter the server address below as Server URL, the name as Username and the app password as Password.',
				other:
					'In your app, add an account of the kind “Google Reader API” or, where there is none, “FreshRSS”. Enter the server address, name and app password below.'
			},
			ownIcons: (app: string) =>
				`Privacy: ${app} loads the icons of your feeds itself, from the feeds’ websites, which see your IP address when it does. Articles and their images come only through rueder.`,
			shotsTitle: 'Step by step, with pictures',
			shots: {
				readyou: [
					'Tap the gear at the top left.',
					'Open Accounts.',
					'Tap Add accounts.',
					'Choose Google Reader.',
					'Enter the server address as Server URL, the name as Username and the app password as Password, then tap Add.'
				],
				netnewswire: [
					'On the Mac: open Settings (⌘,), then Accounts, and click + at the bottom left.',
					'Choose FreshRSS and click Continue.',
					'Enter the name as Login, the app password as Password and the server address as API URL, then click Create.'
				]
			},
			shotAlt: (app: string, step: number) => `${app}, step ${n(step)}`,
			server: 'Server address',
			user: 'Name',
			secret: 'App password',
			copy: (what: string) => `Copy ${what}`,
			copied: 'Copied',
			once: 'The app password is shown only now. Should you lose it, revoke it and make a new one.',
			waiting: 'Waiting for the app to log in …',
			connected: 'Connected: the app has logged in.',
			done: 'Done',
			refusals: {
				wrongPassword: 'The password is not right.',
				codeNeeded:
					'Enter a code of your authenticator app or a recovery code as well, or confirm with a passkey.',
				wrongCode: 'That code is not right. Codes change every 30 seconds.',
				loginAgain:
					'Your account has no password and no second factor yet. Log in again, then make the app password within ten minutes.',
				tooManyApps: 'An account has at most 20 app passwords.',
				tooMany: 'Too many wrong tries. Try again in a few minutes.',
				unreachable: 'The server does not answer. Try again in a moment.'
			}
		},
		secondFactor: {
			title: 'Second factor',
			intro:
				'With a second factor, logging in also takes a code from an authenticator app, or a passkey.',
			app: 'Authenticator app',
			on: 'On.',
			left: (count: number) =>
				`${n(count)} ${plural(count, { one: 'recovery code', other: 'recovery codes' })} left.`,
			off: 'Off.',
			byPasskeys: 'Not set up. Your passkeys keep the second factor on.',
			adminNeeds:
				'This server makes admins admins only with a second factor. Set it up, or log in again with its code, to see the server status.',
			password: 'Your password',
			start: 'Set up',
			scan: 'Scan this code with your authenticator app, or type in the key below.',
			qr: 'QR code for the authenticator app',
			larger: 'Show the QR code larger',
			smaller: 'Show the QR code smaller',
			key: 'Key',
			copyKey: 'Copy the key',
			copied: 'Copied',
			code: 'The code the app shows now',
			codeOrRecovery: 'Code of the app, or a recovery code',
			confirm: 'Confirm',
			cancel: 'Cancel',
			codesTitle: 'Your recovery codes',
			codesIntro:
				'Each logs you in once without your phone. Keep them safe: they are shown only now.',
			copyCodes: 'Copy the codes',
			codesDone: 'I have kept them',
			switchOff: 'Switch off',
			switchOffNote: 'Logging in then takes the password alone again.',
			switchOffNoteKeys: 'Your passkeys keep the second factor on.',
			startWithPasskey: 'Set up with a passkey',
			switchOffWithPasskey: 'Switch off with a passkey',
			refusals: {
				wrongPassword: 'The password is not right.',
				codeNeeded: 'Your passkeys have the second factor on. Enter a recovery code as well.',
				wrongCode: 'That code is not right. Codes change every 30 seconds.',
				loginAgain:
					'Your account has no password and no second factor yet. Log in again, then set up the app within ten minutes.',
				tooMany: 'Too many wrong tries. Try again in a few minutes.',
				unreachable: 'The server does not answer. Try again in a moment.'
			}
		},
		passkeys: {
			title: 'Passkeys',
			intro:
				'A passkey logs you in without name and password, with the PIN, fingerprint or face your device asks for. It counts as a second factor.',
			once: 'With a passkey, your password alone no longer opens your account.',
			none: 'No passkey yet.',
			made: (when: string) => `added ${when}`,
			used: (when: string) => `last used ${when}`,
			unused: 'not used yet',
			add: 'Add a passkey',
			name: 'Name, such as the device',
			defaultName: 'Passkey',
			password: 'Your password',
			code: 'Code of your authenticator app, or a recovery code',
			create: 'Create the passkey',
			working: 'Follow your browser …',
			cancel: 'Cancel',
			remove: 'Remove',
			removeName: (name: string) => `Remove the passkey ${name}`,
			confirmRemove: 'Remove the passkey',
			full: (max: number) => `An account has at most ${n(max)} passkeys.`,
			or: 'or',
			confirmWith: 'Confirm with a passkey',
			codesTitle: 'Your recovery codes',
			codesIntro:
				'Your first passkey turned the second factor on. Each code logs you in once if you lose your device. Keep them safe: they are shown only now.',
			copyCodes: 'Copy the codes',
			copied: 'Copied',
			codesDone: 'I have kept them',
			refusals: {
				cancelled: 'The browser’s window was closed before the passkey was used.',
				known: 'This device has a passkey for your account already.',
				failed: 'This browser or device could not make or use a passkey.',
				wrong: 'The passkey was not taken. Try again.',
				wrongPassword: 'The password is not right.',
				codeNeeded:
					'Your account has a second factor. Enter a code of your app or a recovery code as well, or confirm with a passkey.',
				wrongCode: 'That code is not right. Codes change every 30 seconds.',
				tooManyPasskeys: 'An account has at most 10 passkeys.',
				loginAgain:
					'Your account has no password and no second factor yet. Log in again, then add your first passkey within ten minutes.',
				tooMany: 'Too many wrong tries. Try again in a few minutes.',
				unreachable: 'The server does not answer. Try again in a moment.'
			}
		},
		reports: {
			send: 'Send reports of errors in this browser to this server',
			intro: 'When something on the page goes wrong, the admins of this server learn of it.',
			what: 'A report holds:',
			holds: [
				'the message of the error, without addresses and without numbers that name something',
				'where in rueder’s own files it happened',
				'the version of rueder and your browser with its major version'
			],
			never: 'Never what you read, your feeds, labels or rules. Reports go after 30 days.',
			off: 'Switching this off deletes the reports you sent.'
		}
	},

	rules: {
		intro:
			'Rules hide articles or mark them as read as they arrive. Hidden articles do not count as unread and stay under "Hidden by filters".',
		none: 'No rules yet.',
		add: 'Add a rule',
		new: 'New rule',
		change: 'Change the rule',
		on: 'On',
		scope: 'In',
		scopeAll: 'All feeds',
		scopeFolder: (title: string) => `Folder: ${title}`,
		scopeFeed: (title: string) => `Feed: ${title}`,
		field: 'Look at',
		fields: { any: 'Everything', title: 'Title', content: 'Text', author: 'Author', tag: 'Tag' },
		match: 'Match',
		matches: {
			contains: 'contains',
			word: 'has the word',
			starts: 'starts with',
			ends: 'ends with',
			regex: 'matches the regular expression',
			all: 'every article, whatever it says'
		},
		pattern: 'Text to look for',
		action: 'Then',
		actions: { hide: 'hide the article', read: 'mark it as read' },
		preview: (count: number, total: number) =>
			`Applies to ${n(count)} of ${n(total)} articles here now.`,
		regexTip: 'Regular expressions are read as Rust reads them, whatever the letter case.',
		regexBuilder: 'Build and try one out on regex101',
		invalid: 'This is not a valid regular expression.',
		empty: 'Enter the text to look for.',
		checking: 'Looking what it would catch …',
		hits: (count: number) => `${n(count)} ${plural(count, { one: 'hit', other: 'hits' })}`,
		summary: (field: string, match: string, pattern: string, action: string) =>
			`${field} ${match} “${pattern}”: ${action}`,
		summaryAll: (action: string) => `Every article: ${action}`
	},

	keys: {
		title: 'Keyboard shortcuts',
		note: 'Your keys are kept with the settings. Enter, Escape and g stay as they are.',
		change: (what: string) => `Change the key for: ${what}`,
		changeShort: 'Change',
		press: 'Press a key …',
		taken: (key: string, other: string) => `${key} is already the key for: ${other}`,
		fixed: (key: string) => `${key} cannot be given to a shortcut.`,
		reset: "Back to rueder's keys",
		groups: { articles: 'Articles', lists: 'Lists', go: 'Go to', app: 'Everywhere' },
		next: 'Next article, opened',
		previous: 'Previous article, opened',
		nextCursor: 'Next article, without opening',
		previousCursor: 'Previous article, without opening',
		toggle: 'Open or close the article',
		star: 'Add or remove the star',
		read: 'Mark as read or unread',
		original: 'Open the original in a new tab',
		markAll: 'Mark all as read',
		refresh: 'Refresh the list',
		unreadOnly: 'Unread only, or all items',
		listView: 'List view',
		expandedView: 'Expanded view',
		splitView: 'Three panes',
		magazineView: 'Magazine',
		goHome: 'Home',
		goAll: 'All items',
		goUnread: 'Unread items',
		goStarred: 'Starred items',
		search: 'Search',
		sidebar: 'Show or hide the sidebar',
		help: 'This overview',
		then: 'then'
	},

	labels: {
		title: 'Labels',
		add: 'New label',
		name: 'Name of the label',
		none: 'No labels yet.',
		actions: (title: string) => `Actions for the label ${title}`,
		rename: 'Rename',
		color: 'Color',
		colors: ['Red', 'Orange', 'Yellow', 'Green', 'Teal', 'Blue', 'Purple', 'Gray'],
		remove: 'Delete the label',
		toRemove: 'Delete the label …',
		removeTitle: 'Delete the label?',
		removeText: (title: string) =>
			`Delete the label “${title}”? It goes from every article that carries it.`,
		show: 'Show the labels',
		hide: 'Hide the labels',
		forArticle: 'Labels',
		set: (title: string) => `Label: ${title}`
	},

	subscribe: {
		title: 'Subscribe to a feed',
		address: 'Address of the feed or the website',
		find: 'Find feeds',
		finding: 'Looking …',
		note: 'The demo cannot fetch anything, so the feed stays empty.',
		found: (count: number) => (count === 1 ? 'There is one feed:' : `There are ${n(count)} feeds:`),
		none: 'There is no feed at this address.',
		movedTo: (url: string) => `The site sent the request on to ${url}.`,
		loginWall:
			'Some sites send whoever is not logged in to their login page. Their feeds cannot be read then.',
		subscribed: 'Subscribed',
		show: 'Show',
		untitled: 'Without a name',
		page: 'A website without a feed: rueder makes one of it, with titles and summaries only.',
		folder: 'Into the folder',
		topLevel: 'No folder',
		add: 'Subscribe',
		adding: 'Subscribing …',
		refused: 'That did not work.',
		notAddress: 'That is not the address of a web page or a feed.',
		busy: (seconds: number | null) =>
			seconds
				? `Too many lookups at once. Try again in ${n(seconds)} ${plural(seconds, { one: 'second', other: 'seconds' })}.`
				: 'Too many lookups at once. Try again in a moment.',
		noFetching: 'This server does not fetch feeds.',
		tooLarge: (megabytes: number) => `The file is larger than ${n(megabytes)} MB.`,
		unreachable: 'The server does not answer. Try again in a moment.'
	},

	opml: {
		title: 'Import and export',
		intro: 'Bring your subscriptions from another feed reader as an OPML file, or take them along.',
		import: 'Import an OPML file',
		importing: 'Importing …',
		refused:
			'This file cannot be taken: it is not an OPML file, or it holds more than an account may have.',
		imported: (feeds: number, folders: number) =>
			`${n(feeds)} new ${plural(feeds, { one: 'feed', other: 'feeds' })} and ${n(folders)} new ${plural(folders, { one: 'folder', other: 'folders' })}.`,
		known: (count: number) =>
			`${n(count)} ${plural(count, { one: 'feed was', other: 'feeds were' })} subscribed already.`,
		skipped: (count: number) =>
			`${n(count)} ${plural(count, { one: 'entry was', other: 'entries were' })} left out, not being feeds that can be read.`,
		later: 'Their articles arrive with the next round of fetching.',
		export: 'Export as OPML'
	},

	removeAccount: {
		title: 'Delete the account',
		intro: 'This deletes your account on this rueder for good. It cannot be undone.',
		goes: 'What goes with it: your sessions on all devices, your subscriptions and folders, what you have read, stars, labels, filter rules, settings, reports of errors, invitations and the link to single sign-on.',
		stays:
			'Feeds stay for the others who read them. To take your account elsewhere first, use “Move”.',
		password: 'Your password',
		name: (name: string) => `Type your name, ${name}, to confirm`,
		code: 'Code from your app, or a recovery code',
		submit: 'Delete my account for good',
		wrong: 'That is not right. Nothing was deleted.',
		codeNeeded:
			'Your account has a second factor. Type a code from your app or a recovery code as well, or confirm with a passkey.',
		busy: (minutes: number) =>
			`Too many wrong tries. Try again in ${n(minutes)} ${plural(minutes, { one: 'minute', other: 'minutes' })}.`,
		unreachable: 'The server does not answer. Nothing was deleted.'
	},

	move: {
		intro: 'Take your account to another rueder, or bring it here from one, in one file.',
		howItWorks:
			'An import adds to what is here and takes nothing away. Your settings become those of the file.',
		notInIt: 'Not in the file: your password, your sessions and the texts of articles.',
		export: 'Export the account',
		import: 'Import an account file',
		importing: 'Importing …',
		refused:
			'This file cannot be taken: it is not an account file this rueder can read, or it holds more than an account may have.',
		feeds: (feeds: number, known: number) =>
			`${n(feeds)} new ${plural(feeds, { one: 'feed', other: 'feeds' })}, ${n(known)} subscribed already.`,
		folders: (count: number) =>
			`${n(count)} new ${plural(count, { one: 'folder', other: 'folders' })}.`,
		articles: (found: number) => `${articles(found)} found here.`,
		missing: (count: number) =>
			`${articles(count)} could not be found here; what you had read, starred or labelled of them is lost.`,
		marks: (labels: number, rules: number) =>
			`${n(labels)} new ${plural(labels, { one: 'label', other: 'labels' })} and ${n(rules)} new filter ${plural(rules, { one: 'rule', other: 'rules' })}.`,
		skipped: (count: number) =>
			`${n(count)} ${plural(count, { one: 'entry', other: 'entries' })} of the file could not be taken.`,
		settings: 'Your settings are those of the file now.',
		later:
			'New feeds bring their articles with the next round of fetching. What you had read stays read.',
		busy: (seconds: number | null) =>
			seconds
				? `Too many imports. Try again in ${n(Math.ceil(seconds / 60))} ${plural(Math.ceil(seconds / 60), { one: 'minute', other: 'minutes' })}.`
				: 'Too many imports. Try again later.'
	},

	status: {
		title: 'Server status',
		open: 'Server status',
		loading: 'Asking the server …',
		failed: 'The server did not answer. Try again in a moment.',
		refresh: 'Refresh',
		asOf: (time: string) => `As of ${time}. What is counted is the last hour.`,
		demo: 'Made up, as there is no server here.',
		empty: '–',
		on: 'On',
		off: 'Off',
		took: (median: string, p95: string) => `median ${median}, 95% within ${p95}`,
		hintsTitle: 'Worth a look',
		allWell: 'Nothing stands out.',
		hints: {
			slowRoute: (route: string, took: string) =>
				`${route} is slow: one request in twenty takes longer than ${took}.`,
			serverErrors: (route: string, count: number) =>
				`${route} answered with an error of the server ${n(count)} ${plural(count, { one: 'time', other: 'times' })}.`,
			poolBusy: (size: number) =>
				`All ${n(size)} connections to the database are in use, so requests wait for one.`,
			fetchBacklog: (count: number, late: string) =>
				`${n(count)} ${plural(count, { one: 'feed is', other: 'feeds are' })} fetched late, the latest by ${late}.`,
			feedsFailing: (failing: number, subscribed: number) =>
				`${n(failing)} of ${n(subscribed)} feeds fail.`,
			notFetching: 'The server does not fetch feeds. Is FETCH set to off?',
			fetchPaceFull: (most: number) =>
				`Every round takes as many feeds as it may, and feeds still wait: the pace allows ${n(most)} fetches an hour. FETCH_ROUND, FETCH_AT_ONCE and FETCH_EVERY set it.`,
			cacheMisses: (share: string) =>
				`The database finds only ${share} of what it reads in memory; more shared_buffers would help.`,
			databaseLarge: (size: string, warn: string) =>
				`The database has grown to ${size}; DATABASE_WARN_GB warns from ${warn}. “rueder retention set” lets old articles or their texts go.`,
			longQuery: (took: string) => `A query has been running for ${took}.`,
			imageCacheFull: (share: string) => `The image cache is ${share} full.`,
			errors: (count: number) =>
				`The server logged ${n(count)} ${plural(count, { one: 'error', other: 'errors' })} in the last hour.`,
			limited: (count: number) =>
				`${n(count)} ${plural(count, { one: 'request was', other: 'requests were' })} turned away as too many.`,
			browserErrors: (count: number) =>
				`Browsers reported ${n(count)} ${plural(count, { one: 'error', other: 'different errors' })} in the last day.`,
			reportedFeeds: (count: number) =>
				`Readers reported ${n(count)} ${plural(count, { one: 'feed', other: 'feeds' })} that ${plural(count, { one: 'is', other: 'are' })} not blocked.`
		},
		build: {
			title: 'Build',
			commit: 'Commit',
			/** The build had changes that were never committed, so the commit says little. */
			dirty: (commit: string) => `${commit}, with changes of its own`,
			branch: 'Branch',
			tag: 'Tag',
			committed: 'Committed',
			where: 'Runs',
			container: 'in a container',
			host: 'on the machine itself',
			target: 'For',
			profile: 'Compiled',
			profileValue: (profile: string, level: string) => `${profile}, optimization ${level}`,
			ci: 'Built by',
			ciValue: 'a run of the CI',
			byHand: 'hand'
		},
		server: {
			title: 'Server',
			version: 'Version',
			running: 'Running since',
			memory: 'Memory',
			accounts: 'Accounts',
			feeds: 'Feeds',
			feedsValue: (fetched: number, all: number) => `${n(fetched)} fetched, ${n(all)} in all`,
			articles: 'Articles',
			articlesValue: (count: number) => `about ${n(count)}`,
			live: 'Open tabs'
		},
		database: {
			title: 'Database',
			pool: 'Connections of rueder',
			poolValue: (size: number, idle: number, max: number) =>
				`${n(size)} open, ${n(idle)} idle, at most ${n(max)}`,
			connections: 'All connections',
			size: 'Size',
			sizeWarn: (size: string, warn: string) => `${size}, warning from ${warn}`,
			hitRatio: 'Read from memory',
			deadlocks: 'Deadlocks',
			longest: 'Longest running query',
			tables: 'Largest tables',
			table: 'Table',
			bytes: 'Size',
			rows: 'Rows, about'
		},
		fetcher: {
			title: 'Fetching feeds',
			state: 'Fetching',
			lastRound: 'Last round',
			lastRoundValue: (ago: string, feeds: number, took: string) =>
				`${ago}: ${n(feeds)} ${plural(feeds, { one: 'feed', other: 'feeds' })} in ${took}`,
			fetches: 'Fetches',
			fetchesValue: (fetched: number, unchanged: number, failed: number) =>
				`${n(fetched)} brought the feed, ${n(unchanged)} unchanged, ${n(failed)} failed`,
			broken: 'Failed at the database',
			newArticles: 'New articles',
			took: 'Time per fetch',
			overdue: 'Fetched late',
			overdueValue: (count: number, late: string) => `${n(count)}, the latest by ${late}`,
			waiting: 'Not fetched yet',
			pace: 'Pace',
			paceValue: (round: number, every: string, atOnce: number, most: number) =>
				`${n(round)} ${plural(round, { one: 'feed', other: 'feeds' })} every ${every}, ${n(atOnce)} at once: at most ${n(most)} an hour`,
			perHour: 'Fetches in the last hour',
			behind: 'Behind',
			behindValue: (late: string) => `the feed waiting longest is ${late} past its time`,
			notBehind: 'Nothing is waiting',
			failing: 'Failing feeds, by why',
			noneFailing: 'No feed fails.',
			feeds: (count: number) => `${n(count)} ${plural(count, { one: 'feed', other: 'feeds' })}`,
			failures: {
				status: (code: number | null) =>
					code ? `The site answers ${code}` : 'The site answers with an error',
				timeout: 'The site takes too long',
				blocked: 'The address is in a network rueder does not fetch from',
				dns: 'The name has no address',
				network: 'No connection, or it broke off',
				too_large: 'Too large',
				redirects: 'Too many redirects, or a broken one',
				unreadable: 'Not a feed rueder can read',
				other: 'Something else'
			}
		},
		finder: {
			title: 'Feed search',
			state: 'Looking at addresses',
			lookups: 'Lookups',
			lookupsValue: (found: number, none: number, failed: number) =>
				`${n(found)} found feeds, ${n(none)} found none, ${n(failed)} failed`,
			limited: 'Over the limit of the account',
			took: 'Time per lookup'
		},
		rssifier: {
			title: 'Websites without a feed',
			state: 'RSSifier',
			pages: 'Websites read',
			pagesValue: (pages: number, failing: number) => `${n(pages)}, ${n(failing)} of them failing`,
			used: 'Used of the token',
			usedValue: (requests: number, fetches: number, underWay: number) =>
				`${n(requests)} requests in the last minute, ${n(fetches)} pages fetched in the last hour, ${n(underWay)} under way`,
			unanswered: (why: string) => `RSSifier does not answer: ${why}`,
			limits: 'Limits of the token',
			limitsValue: (perMinute: string, perHour: string, atOnce: string) =>
				`${perMinute} per minute, ${perHour} pages per hour, ${atOnce} at once`,
			noLimit: 'no limit'
		},
		images: {
			title: 'Image proxy',
			state: 'Proxy',
			cache: 'Cache',
			cacheValue: (used: string, max: string) => `${used} of ${max}`,
			served: 'Images',
			servedValue: (cached: number, fetched: number) =>
				`${n(cached)} from the cache, ${n(fetched)} fetched`,
			refused: 'Refused',
			refusedValue: (source: number, notImage: number, tooLarge: number, notFound: number) =>
				`${n(source)} source failed, ${n(notImage)} no image, ${n(tooLarge)} too large, ${n(notFound)} wrong address`,
			took: 'Time per fetched image',
			failingSources: 'Sources left alone for now'
		},
		requests: {
			title: 'Requests',
			all: 'All requests',
			allValue: (count: number, took: string) => `${n(count)}, ${took}`,
			answers: 'Answers',
			answersValue: (fine: number, refused: number, errors: number) =>
				`${n(fine)} fine, ${n(refused)} refused, ${n(errors)} errors of the server`,
			route: 'Route',
			count: 'Count',
			median: 'Median',
			p95: '95%',
			max: 'Longest',
			errors: 'Errors',
			none: 'No requests in the last hour.'
		},
		problems: {
			title: 'Warnings and errors',
			counts: (errors: number, warnings: number) =>
				`In the last hour ${n(errors)} ${plural(errors, { one: 'error', other: 'errors' })} and ${n(warnings)} ${plural(warnings, { one: 'warning', other: 'warnings' })}.`,
			none: 'Nothing was logged since the start.',
			error: 'Error',
			warning: 'Warning',
			times: (count: number, last: string) => (count > 1 ? `${n(count)} times, last ${last}` : last)
		},
		browsers: {
			title: 'Errors in browsers',
			off: 'This server takes no reports of errors (CLIENT_REPORTS=off).',
			consenting: (count: number) =>
				`${n(count)} ${plural(count, { one: 'account sends', other: 'accounts send' })} reports. Errors stay 30 days after they last happened.`,
			none: 'No browser reported an error.',
			kinds: {
				error: 'Error',
				rejection: 'Failed promise',
				component: 'Part of the page',
				request: 'Request'
			},
			hits: (count: number, accounts: number, last: string) =>
				`${n(count)} ${plural(count, { one: 'time', other: 'times' })} in ${n(accounts)} ${plural(accounts, { one: 'account', other: 'accounts' })}, last ${last}`,
			where: (versions: string, browsers: string) => `Version ${versions} · ${browsers}`
		},
		reported: {
			title: 'Reported feeds',
			text: 'Who reported is not shown here. “rueder feed block <address>” blocks a feed for everyone, “rueder feed unblock <address>” lifts it.',
			none: 'Nobody reported a feed.',
			reports: (count: number, last: string) =>
				`${n(count)} ${plural(count, { one: 'report', other: 'reports' })}, last ${last}`,
			blocked: 'Blocked'
		}
	},

	update: {
		ready: 'A new version of rueder is ready.',
		reload: 'Reload',
		later: 'Later'
	},

	crash: {
		title: 'Something went wrong on this page.',
		text: 'Reload the page to go on. What you read and changed is saved on the server.',
		reload: 'Reload'
	},

	demo: {
		badge: 'Demo',
		note: 'A demo with made-up feeds. Nothing is saved on a server.',
		arrive: 'Let an article arrive',
		pause: 'Pause new articles',
		resume: 'Resume new articles',
		revise: 'Change the open article',
		revised: 'Update: this paragraph was added to try out the versions.',
		reviseHint: 'Open an article first.'
	}
};

export type Messages = typeof en;
export default en;
