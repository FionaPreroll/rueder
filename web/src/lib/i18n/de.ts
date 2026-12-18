// Die deutschen Texte, in der Form des englischen Katalogs (en.ts). Angeredet
// wird mit „du“; „Feed“ und „Artikel“ bleiben, „Item“ heißt hier „Artikel“.

import type { Messages } from './en.ts';
import { formatNumber as n, plural } from './intl.ts';

const de: Messages = {
	languageName: 'Deutsch',

	articles: (count) => `${n(count)} Artikel`,

	common: {
		close: 'Schließen',
		cancel: 'Abbrechen',
		save: 'Speichern',
		delete: 'Löschen',
		edit: 'Bearbeiten'
	},

	nav: {
		subscribe: 'Abonnieren',
		home: 'Startseite',
		all: 'Alle Artikel',
		unreadItems: 'Ungelesene Artikel',
		starred: 'Markierte Artikel',
		hidden: 'Von Filtern ausgeblendet',
		subscriptions: 'Abonnements',
		newFolder: 'Neuer Ordner',
		groupedFolder: 'Neuer Ordner',
		folderName: 'Name des Ordners',
		renameFolder: 'Umbenennen',
		removeFolder: 'Ordner entfernen, Inhalt behalten',
		folderActions: (title) => `Aktionen für den Ordner ${title}`,
		feedName: 'Name des Feeds',
		feedNameHint: 'Leer für den eigenen Namen des Feeds',
		renameFeed: 'Umbenennen',
		unsubscribe: 'Abbestellen',
		toUnsubscribe: 'Abbestellen …',
		toMove: 'Verschieben …',
		moveTitle: (title) => `„${title}“ verschieben nach`,
		reportFeed: 'Feed melden …',
		feedInfo: 'Feed-Infos …',
		feedActions: (title) => `Aktionen für den Feed ${title}`,
		unsubscribeTitle: 'Abbestellen?',
		unsubscribeText: (title) =>
			`„${title}“ abbestellen? Was du dort gelesen und markiert hast, geht verloren.`,
		openFolder: 'Ordner aufklappen',
		closeFolder: 'Ordner zuklappen',
		openSidebar: 'Seitenleiste einblenden',
		closeSidebar: 'Seitenleiste ausblenden',
		search: 'Suchen',
		searchPlaceholder: 'In diesen Artikeln suchen',
		clearSearch: 'Suche leeren',
		settings: 'Einstellungen',
		accountSettings: 'Kontoeinstellungen',
		shortcuts: 'Tastaturkürzel',
		live: 'Live',
		liveOn: 'Neue Artikel kommen von selbst an. Klick zum Anhalten.',
		liveOff: 'Angehalten. Klick, damit wieder neue Artikel ankommen.',
		paused: 'Angehalten',
		account: (name) => `Angemeldet als ${name}`,
		logout: 'Abmelden',
		appSettings: 'Server und App-Updates',
		install: 'Als App installieren',
		installSafari:
			'So wird rueder zur App: Ablage › Zum Dock hinzufügen auf dem Mac, Teilen › Zum Home-Bildschirm auf iPhone und iPad.',
		unread: (count) => `${n(count)} ungelesen`,
		hiddenCount: (count) => `${n(count)} von Filtern ausgeblendet`,
		fetchFailed: (reason) => `Der letzte Abruf ist fehlgeschlagen: ${reason}`,
		waiting: 'Noch nicht abgerufen',
		blocked: 'Vom Betreiber dieses rueder gesperrt',
		moveHint: 'Zum Sortieren ziehen, oder Alt mit den Pfeiltasten drücken',
		resizeSidebar: 'Wie breit die Seitenleiste ist: ziehen, oder die Pfeiltasten nehmen',
		tooDeep: (levels) => `Ordner lassen sich höchstens ${levels} Ebenen tief verschachteln.`
	},

	toolbar: {
		refresh: 'Aktualisieren',
		showAll: 'Alle Artikel',
		showUnread: 'Nur ungelesene',
		show: 'Anzeigen',
		newestFirst: 'Neueste zuerst',
		oldestFirst: 'Älteste zuerst',
		markAllRead: 'Alle als gelesen markieren',
		markOptions: 'Weitere Arten, als gelesen zu markieren',
		phoneMenu: (shown) => `Ansicht, gezeigt: ${shown}`,
		/** The button of a phone that opens the ways to mark as read. */
		markMenu: 'Als gelesen markieren …',
		markEverything: 'Alle Artikel',
		markOlderDay: 'Artikel, die älter als ein Tag sind',
		markOlderWeek: 'Artikel, die älter als eine Woche sind',
		listView: 'Listenansicht',
		expandedView: 'Erweiterte Ansicht',
		splitView: 'Drei Bereiche: Baum, Liste und Artikel',
		magazineView: 'Magazin',
		previous: 'Vorheriger Artikel',
		next: 'Nächster Artikel',
		newArticles: (count) =>
			`${n(count)} ${plural(count, { one: 'neuer Artikel', other: 'neue Artikel' })}`
	},

	list: {
		empty: 'Hier sind keine Artikel.',
		emptyUnread: 'Hier ist nichts ungelesen.',
		emptySearch: 'Kein Artikel passt zur Suche.',
		found: (count, more, words) => `${n(count)}${more ? '+' : ''} Artikel mit „${words}“`,
		searchAll: 'In allen Feeds suchen',
		feedFailing:
			'rueder versucht es später wieder und wartet nach jedem Fehlschlag länger, oder so lange, wie die Seite bittet. Scheitert es weiter, ist der Feed vielleicht umgezogen.',
		hiddenNote:
			'Deine Filterregeln haben diese Artikel ausgeblendet. Öffne einen, um zu sehen, welche Regel es war.',
		toRules: 'Filterregeln',
		emptyFeed: 'Dieser Feed hat noch keine Artikel.',
		waitingFeed:
			'Dieser Feed wurde noch nicht abgerufen. Seine Artikel kommen mit der nächsten Runde des Abrufs, in wenigen Minuten.',
		showAll: 'Alle Artikel anzeigen',
		more: 'Mehr anzeigen',
		star: 'Markierung hinzufügen',
		unstar: 'Markierung entfernen',
		keepUnread: 'Als ungelesen behalten',
		openOriginal: 'Original öffnen',
		showFeed: 'Alle Artikel dieses Feeds in rueder anzeigen',
		from: 'aus',
		by: (author) => `von ${author}`,
		updated: 'aktualisiert',
		updatedHeadline: 'neue Überschrift',
		updatedTitle: (count) =>
			`Seit dem ersten Abruf geändert; ${n(count)} ${plural(count, { one: 'frühere Version', other: 'frühere Versionen' })}`,
		updatedHeadlineTitle: (count) =>
			`Die Überschrift wurde neu geschrieben, der Text ist wie er war; ${n(count)} ${plural(count, { one: 'frühere Version', other: 'frühere Versionen' })}`,
		compare: 'Versionen vergleichen',
		hiddenBy: (rule) => `Ausgeblendet von der Regel: ${rule}`,
		textDropped: 'Dieser Server bewahrt den Text dieses Artikels nicht mehr auf, weil er alt ist.',
		textDroppedOriginal: 'An der Quelle lesen',
		loading: 'Der Text wird geladen …',
		loadingList: 'Wird geladen …',
		toTop: 'Zurück nach oben',
		pick: 'Einen Artikel wählen, um ihn hier zu lesen.',
		resizeList: 'Wie breit die Liste ist: ziehen, oder die Pfeiltasten nehmen',
		closeArticle: 'Artikel schließen',
		blockedFeed:
			'Der Betreiber dieses rueder hat diesen Feed gesperrt. Er wird nicht abgerufen, und seine Artikel werden nicht gezeigt.',
		articleActions: 'Weitere Aktionen für den Artikel',
		articleInfo: 'Artikel-Infos …',
		articleSource: 'Quelltext …',
		ruleFromArticle: 'Filterregel erstellen …',
		reportArticle: 'Artikel melden …'
	},

	report: {
		feedTitle: 'Feed melden',
		articleTitle: 'Artikel melden',
		text: (title) =>
			`Der Betreiber dieses rueder sieht, dass „${title}“ gemeldet wurde, warum und was du schreibst, aber nicht, wer gemeldet hat. Er entscheidet, ob er es für alle sperrt.`,
		reason: 'Warum',
		reasons: {
			illegal: 'Gegen das Gesetz',
			copyright: 'Fremdes Werk',
			malicious: 'Schadsoftware, Phishing oder Betrug',
			spam: 'Spam',
			other: 'Etwas anderes'
		},
		note: 'Was du hinzufügen möchtest (freiwillig)',
		left: (count) => `Noch ${n(count)} Zeichen`,
		send: 'Meldung senden',
		sending: 'Wird gesendet …',
		sent: 'Danke. Die Meldung ist beim Betreiber dieses rueder angekommen.',
		tooMany: 'Du hast zuletzt viele Meldungen gesendet. Versuch es später wieder.',
		unreachable: 'Die Meldung hat den Server nicht erreicht. Versuch es später wieder.'
	},

	feedInfo: {
		title: 'Feed-Infos',
		text: (title) =>
			`Was dieser rueder über „${title}“ weiß und wie er ihn abruft. Wenn der Feed nicht geht, kopier das in deine Nachricht an den Betreiber.`,
		number: 'Nummer',
		name: 'Name',
		address: 'Feed-Adresse',
		site: 'Website',
		noSite: 'Keine',
		agent: 'Abgerufen als',
		agents: { rueder: 'rueder', browser: 'Browser' },
		every: 'Abgerufen alle',
		fetched: 'Letzter Abruf',
		succeeded: 'Letzter Abruf, der ging',
		failed: 'Letzter Fehler',
		next: 'Nächster Abruf',
		blocked: 'Keiner, der Betreiber hat den Feed gesperrt',
		articles: 'Artikel bisher',
		heldBack: 'Neue Artikel ausgelassen (Grenze je Tag)',
		never: 'Nie',
		fetchAs: 'Abrufen als',
		fetchAsHint:
			'Für alle, die den Feed lesen. Als Browser für Websites, die rueder abweisen. Er wird gleich neu abgerufen.',
		notSwitched: 'Das ging nicht. Versuch es später wieder.',
		atMost: 'Höchstens alle',
		noLimit: 'Keine Grenze',
		atMostHint:
			'Für alle, die den Feed lesen, für Websites, die über zu viele Anfragen klagen (429): Er wird nie öfter abgerufen, wie viel er auch bringt.',
		copy: 'Kopieren',
		copied: 'Kopiert',
		loading: 'Wird geladen …',
		unreachable: 'Der Server hat nicht geantwortet. Versuch es später wieder.'
	},

	articleInfo: {
		title: 'Artikel-Infos',
		text: (title) =>
			`Was dieser rueder über „${title}“ und seine Versionen weiß. Wenn daran etwas falsch aussieht, kopier das in deine Nachricht an den Betreiber.`,
		feed: 'Feed',
		feedNumber: 'Feed-Nummer',
		number: 'Nummer im Feed',
		name: 'Titel',
		id: 'Kennung im Feed',
		link: 'Link',
		noLink: 'Keiner',
		published: 'Veröffentlicht',
		fetched: 'Zuerst abgerufen',
		changed: 'Zuletzt geändert',
		never: 'Nie',
		changedAt: (when, what) => `${when} (${what})`,
		what: { title: 'der Titel', text: 'der Text', both: 'Titel und Text' },
		version: 'Version',
		kept: 'Aufbewahrte Versionen',
		textLabel: 'Text',
		textDropped: 'Nicht mehr aufbewahrt, weil er alt ist',
		copy: 'Kopieren',
		copied: 'Kopiert',
		loading: 'Wird geladen …',
		unreachable: 'Der Server hat nicht geantwortet. Versuch es später wieder.'
	},
	articleSource: {
		title: 'Quelltext des Artikels',
		text: 'Der Artikel als HTML, so wie dieser rueder ihn nach der Bereinigung aufbewahrt, oder so, wie der Feed ihn geschickt hat. Links und Bilder behalten hier ihre eigenen Adressen, so dass sich ein übrig gebliebener Tracking-Parameter zeigt.',
		show: 'Zeigen',
		kinds: { cleaned: 'Bereinigt', original: 'Wie vom Feed geschickt' },
		noText: 'Dieser Server bewahrt den Text dieses Artikels nicht mehr auf.',
		noOriginal: 'Dieser Server bewahrt nicht mehr auf, was der Feed geschickt hat.',
		copy: 'Kopieren',
		copied: 'Kopiert',
		loading: 'Wird geladen …',
		unreachable: 'Der Server hat nicht geantwortet. Versuch es später wieder.'
	},

	media: {
		title: 'Anhänge',
		play: 'Abspielen',
		image: 'Bild',
		zoomIn: 'Vergrößern',
		zoomOut: 'Verkleinern'
	},

	connection: {
		reconnecting: 'Verbindung wird wiederhergestellt …',
		unreachable: (since: string) => `Der Server antwortet nicht, seit ${since}.`,
		offline: (since: string) => `Kein Netz, seit ${since}.`,
		retry: 'Jetzt versuchen',
		unsent: (count: number) =>
			plural(count, { one: '1 Änderung wartet.', other: `${n(count)} Änderungen warten.` })
	},

	notice: {
		unreachable: 'Der Server antwortet nicht. Was du siehst, ist vielleicht nicht mehr aktuell.',
		notSaved:
			'Der Server hat deine letzte Änderung nicht angenommen. Sie wurde hier zurückgenommen.',
		tooManyUnsent: 'Es warten so viele Änderungen auf den Server, dass diese zurückgenommen wurde.'
	},

	login: {
		title: 'Bei rueder anmelden',
		about:
			'Ein Feedreader: Er holt, was die Seiten veröffentlichen, denen du folgst, und zeigt, was du noch nicht gelesen hast.',
		name: 'Name',
		password: 'Passwort',
		submit: 'Anmelden',
		checking: 'Einen Moment …',
		wrong: 'Name oder Passwort stimmt nicht.',
		codeNeeded:
			'Dieses Konto hat einen zweiten Faktor. Gib den Code ein, den deine App zeigt, oder einen Wiederherstellungscode, oder melde dich mit einem Passkey an.',
		wrongCode: 'Dieser Code stimmt nicht. Codes wechseln alle 30 Sekunden.',
		code: 'Code',
		codeNote:
			'Die sechs Ziffern aus deiner Authenticator-App oder einer deiner Wiederherstellungscodes.',
		tooMany: (minutes) =>
			`Zu viele falsche Versuche. Versuch es in ${n(minutes)} ${plural(minutes, { one: 'Minute', other: 'Minuten' })} wieder.`,
		unreachable: 'Der Server antwortet nicht. Versuch es gleich noch einmal.',
		retry: 'Noch einmal versuchen',
		or: 'oder',
		oidc: 'Mit Single Sign-on anmelden',
		passkey: 'Mit Passkey anmelden',
		passkeyCancelled:
			'Es wurde kein Passkey benutzt. Versuch es noch einmal oder melde dich mit Name und Passwort an.',
		passkeyFailed: 'Dieser Browser oder dieses Gerät kann hier keinen Passkey benutzen.',
		passkeyWrong: 'Dieser Passkey gehört zu keinem Konto hier.',
		oidcFailed: 'Die Anmeldung über Single Sign-on hat nicht geklappt. Versuch es noch einmal.',
		oidcDenied: 'Die Anmeldung über Single Sign-on wurde abgebrochen.',
		oidcUnknown:
			'Zu dieser Anmeldung gehört hier kein Konto. Bitte die Person, die diesen rueder betreibt, es zu verknüpfen.',
		disabled: 'Dieses Konto ist gesperrt. Frag die Person, die diesen rueder betreibt, warum.',
		unconfirmed:
			'Dieses Konto wartet darauf, dass seine E-Mail-Adresse bestätigt wird. Öffne den Link in der Mail, oder lass ihn noch einmal schicken.',
		resend: 'Link noch einmal schicken',
		resent: 'Der Link ist wieder unterwegs. Schau in deine Mails, auch in den Spam-Ordner.',
		resendWrong:
			'Gib Name und Passwort des Kontos ein, um den Link noch einmal schicken zu lassen.',
		forgot: 'Passwort vergessen?',
		removed: 'Dein Konto ist gelöscht, mit allem, was deins war.',
		note: 'Registrieren kann man sich nicht. Konten legt an, wer diesen rueder betreibt.'
	},

	legal: {
		imprint: 'Impressum',
		privacy: 'Datenschutzerklärung',
		terms: 'Nutzungsbedingungen',
		agree: { before: 'Ich stimme den ', link: 'Nutzungsbedingungen', after: ' zu.' },
		changed: 'Die Nutzungsbedingungen haben sich geändert',
		changedIntro:
			'Bitte lies die neuen Nutzungsbedingungen. Um rueder weiter zu nutzen, stimm ihnen zu.',
		read: 'Nutzungsbedingungen lesen',
		accept: 'Ich stimme zu',
		decline: 'Abmelden',
		notSaved: 'Das hat nicht geklappt. Versuch es gleich noch einmal.'
	},

	register: {
		title: 'Konto anlegen',
		invited: 'Du wurdest zu diesem rueder eingeladen. Such dir einen Namen und ein Passwort aus.',
		again: 'Das Passwort noch einmal',
		passwordRule: (characters) => `Mindestens ${n(characters)} Zeichen.`,
		mismatch: 'Die beiden Passwörter sind verschieden.',
		submit: 'Konto anlegen',
		solving: 'Dieser Browser wird geprüft …',
		toRegister: 'Konto anlegen',
		toLogin: 'Bei einem vorhandenen Konto anmelden',
		closed: 'Ohne Einladung kann sich hier niemand registrieren.',
		inviteGone: 'Diese Einladung gilt nicht mehr. Bitte um eine neue.',
		full: 'Hier ist kein Platz für ein weiteres Konto.',
		today: 'Für heute wurden hier genug Konten angelegt. Versuch es morgen wieder.',
		captcha: 'Die Prüfung dieses Browsers ging nicht durch. Versuch es noch einmal.',
		taken: 'Ein Konto mit diesem Namen gibt es schon.',
		terms: 'Stimm den Nutzungsbedingungen zu, um ein Konto anzulegen.',
		invalid: 'Diesen Namen oder dieses Passwort nimmt der Server nicht an.',
		email: 'E-Mail-Adresse',
		emailOptional: 'E-Mail-Adresse (freiwillig)',
		emailNote: 'Du bekommst einen Link, um sie zu bestätigen.',
		emailRequiredNote:
			'Du bekommst einen Link, um sie zu bestätigen; das Konto kann sich anmelden, sobald du ihn geöffnet hast.',
		emailInvalid: 'Gib eine E-Mail-Adresse an, an die Mails gehen können.',
		unsent:
			'Der Link konnte nicht verschickt werden, darum wurde kein Konto angelegt. Versuch es später noch einmal.',
		tooMany: (minutes) =>
			`Zu viele Versuche. Versuch es in ${n(minutes)} ${plural(minutes, { one: 'Minute', other: 'Minuten' })} wieder.`,
		awaitingTitle: 'Schau in deine Mails',
		awaiting: (address, hours) =>
			`Das Konto ist angelegt. Ein Link ging an ${address}: Öffne ihn innerhalb von ${n(hours)} Stunden, dann melde dich an.`
	},

	forgot: {
		title: 'Passwort vergessen?',
		intro:
			'Gib deinen Namen oder deine E-Mail-Adresse an. Ein Link für ein neues Passwort geht an die bestätigte Adresse.',
		field: 'Name oder E-Mail-Adresse',
		submit: 'Link schicken',
		asked: (minutes) =>
			`Gibt es ein solches Konto mit bestätigter Adresse, ist ein Link an sie unterwegs, ${n(minutes)} Minuten lang gültig. Schau auch in den Spam-Ordner.`,
		tooMany: (minutes) =>
			`Zu oft gefragt. Versuch es in ${n(minutes)} ${plural(minutes, { one: 'Minute', other: 'Minuten' })} wieder.`,
		back: 'Zurück zur Anmeldung'
	},

	reset: {
		title: 'Neues Passwort setzen',
		intro: 'Alle Browser und Geräte des Kontos werden abgemeldet.',
		fresh: 'Neues Passwort',
		again: 'Neues Passwort noch einmal',
		submit: 'Passwort setzen',
		mismatch: 'Die beiden stimmen nicht überein.',
		gone: 'Dieser Link gilt nicht mehr. Fordere einen neuen an.',
		invalid: 'Der Server hat dieses Passwort nicht angenommen.',
		done: 'Das Passwort ist gesetzt. Melde dich damit an.',
		cancel: 'Abbrechen'
	},

	email: {
		title: 'E-Mail-Adresse',
		intro: 'rueder schreibt dir nur zu deinem Konto.',
		current: 'Deine Adresse',
		none: 'Das Konto hat keine Adresse.',
		pending: (address, hours) =>
			`Ein Link ging an ${address}. Die Adresse gilt, sobald er geöffnet ist, innerhalb von ${n(hours)} Stunden; bis dahin bleibt die bisherige.`,
		address: 'Neue Adresse',
		password: 'Dein Passwort',
		passwordNote: 'Damit niemand sonst, der diesen Browser hat, deine Mails anderswohin schickt.',
		code: 'Code des zweiten Faktors',
		submit: 'Link schicken',
		sent: 'Der Link ist unterwegs. Schau in deine Mails, auch in den Spam-Ordner.',
		remove: 'Adresse entfernen',
		removeIntro: 'Ohne Adresse bekommst du keine Mails. Sonst bleibt das Konto, wie es ist.',
		removed: 'Die Adresse ist entfernt.',
		wrong: 'Das Passwort oder der Code stimmt nicht.',
		codeNeeded: 'Dieses Konto hat einen zweiten Faktor. Gib auch seinen Code ein.',
		loginAgain:
			'Dein Konto hat noch kein Passwort und keinen zweiten Faktor. Melde dich neu an und gib die Adresse innerhalb von zehn Minuten ein.',
		invalid: 'Gib eine E-Mail-Adresse an, an die Mails gehen können.',
		same: 'Das ist die Adresse, die das Konto schon hat.',
		required:
			'Jedes Konto auf diesem rueder braucht eine Adresse; sie lässt sich ändern, nicht entfernen.',
		busy: (minutes) =>
			`Zu viele Versuche oder Mails. Versuch es in ${n(minutes)} ${plural(minutes, { one: 'Minute', other: 'Minuten' })} wieder.`,
		unsent: 'Die Mail konnte nicht verschickt werden. Versuch es später noch einmal.',
		unreachable: 'Der Server antwortet nicht. Es wurde nichts geändert.',
		askTitle: 'E-Mail-Adresse angeben',
		askIntro:
			'Jedes Konto auf diesem rueder braucht jetzt eine E-Mail-Adresse. Gib deine an und öffne den Link, der an sie geht.',
		askWaiting:
			'Sobald du den Link öffnest, verschwindet das hier von selbst. Kam nichts? Schick ihn noch einmal, oder an eine andere Adresse.',
		logOut: 'Abmelden',
		confirmed: (address) => `Die Adresse ${address} ist bestätigt.`,
		confirmedLogIn: 'Das Konto ist bereit: Melde dich an.',
		gone: 'Dieser Link gilt nicht mehr: Er wurde schon benutzt, ein neuerer wurde geschickt, oder er ist älter als ein Tag.',
		taken: 'Ein anderes Konto hat diese Adresse inzwischen.',
		confirmUnreachable: 'Der Server antwortet nicht. Öffne den Link gleich noch einmal.',
		close: 'Schließen'
	},

	invites: {
		intro:
			'Mit einem Link kann jemand ein Konto auf diesem rueder anlegen. Er wird einmal gezeigt, hier, wenn du ihn erzeugst.',
		left: (count) =>
			count === 0
				? 'Du hast keine Einladungen zu vergeben.'
				: `Du kannst noch ${n(count)} ${plural(count, { one: 'Person', other: 'Personen' })} einladen.`,
		admin: 'Als Admin kannst du immer einladen.',
		uses: 'Für wie viele Konten',
		make: 'Link erzeugen',
		noneLeft: 'Für so viele hast du keine Einladungen mehr.',
		failed: 'Das hat nicht geklappt. Versuch es gleich noch einmal.',
		link: 'Der Link, zum Weitergeben jetzt',
		copy: 'Kopieren',
		copied: 'Kopiert',
		goodFor: (days) => `Ein Link gilt ${n(days)} ${plural(days, { one: 'Tag', other: 'Tage' })}.`,
		yours: 'Deine Links',
		none: 'Du hast noch keine Links erzeugt.',
		used: (uses, of) => `${n(uses)} von ${n(of)} benutzt`,
		until: (when) => `gilt bis ${when}`,
		ran: (when) => `abgelaufen ${when}`,
		usedUp: 'aufgebraucht',
		revoked: 'zurückgezogen',
		revoke: 'Zurückziehen',
		revokeLink: (made) => `Den Link zurückziehen, der ${made} erzeugt wurde`
	},

	home: {
		newIn: 'Neu in deinen Abonnements',
		allRead: 'Du hast alles gelesen. Neue Artikel erscheinen hier, sobald sie ankommen.',
		recentlyStarred: 'Zuletzt markiert',
		noStars: 'Noch nichts markiert. Drück s auf einem Artikel.',
		problems: 'Feeds mit Problemen',
		tips: 'Tipps',
		tipKeys: 'Mit ? siehst du alle Tastaturkürzel; j und k gehen durch die Artikel.',
		tipDrag: 'Zieh Feeds und Ordner in der Seitenleiste, um sie zu sortieren.',
		tipFilters: 'Filterregeln in den Einstellungen blenden Artikel nach Stichwort oder Autor aus.',
		showFeed: (title) => `${title} anzeigen`
	},

	versions: {
		title: 'Versionen dieses Artikels',
		current: 'Aktuelle Version',
		version: (rev) => `Version ${rev}`,
		fetched: (when) => `abgerufen ${when}`,
		compareWith: 'Aktuelle Version vergleichen mit',
		legendAdded: 'hinzugefügt',
		legendRemoved: 'entfernt',
		titleWas: 'Der Titel lautete:',
		same: 'Der Text dieser Version ist derselbe wie der aktuelle.',
		sameWords: 'Die Wörter sind dieselben; Bilder oder Links haben sich geändert.',
		markup: 'Wörter, Bilder und Links sind dieselben; nur der Aufbau des Textes hat sich geändert.',
		pictures: 'Geänderte Bilder',
		noPicture: 'Keines',
		address: 'Adresse des Bildes',
		links: 'Geänderte Links'
	},

	account: {
		title: 'Kontoeinstellungen',
		tabs: {
			password: 'Passwort',
			email: 'E-Mail',
			security: 'Sicherheit',
			apps: 'Apps',
			invites: 'Einladungen',
			move: 'Umzug',
			privacy: 'Datenschutz',
			remove: 'Konto löschen'
		},
		password: {
			title: 'Passwort ändern',
			titleFirst: 'Passwort setzen',
			intro:
				'Ein neues Passwort meldet jeden anderen Browser und jedes andere Gerät ab und widerruft alle App-Passwörter.',
			introFirst:
				'Mit einem Passwort kann sich dieses Konto auch mit seinem Namen anmelden, nicht nur über Single Sign-on.',
			current: 'Bisheriges Passwort',
			fresh: 'Neues Passwort',
			again: 'Neues Passwort wiederholen',
			submit: 'Passwort ändern',
			submitFirst: 'Passwort setzen',
			done: 'Das Passwort ist geändert. Jeder andere Browser und jedes andere Gerät ist abgemeldet, App-Passwörter sind widerrufen.',
			doneFirst: 'Das Passwort ist gesetzt.',
			mismatch: 'Die beiden stimmen nicht überein.',
			code: 'Code des zweiten Faktors',
			wrong: 'Das bisherige Passwort oder der Code ist nicht richtig.',
			codeNeeded:
				'Dieses Konto hat einen zweiten Faktor. Gib auch einen Code deiner Authenticator-App oder einen Wiederherstellungscode ein, oder bestätige mit einem Passkey.',
			loginAgain:
				'Dein Konto hat noch kein Passwort und keinen zweiten Faktor. Melde dich neu an und setze das Passwort innerhalb von zehn Minuten.',
			invalid: (characters) =>
				`Der Server hat das Passwort nicht angenommen. Mindestens ${n(characters)} Zeichen.`,
			busy: (minutes) =>
				`Zu viele Fehlversuche. Versuche es in ${n(minutes)} ${plural(minutes, { one: 'Minute', other: 'Minuten' })} wieder.`,
			unreachable: 'Der Server antwortet nicht. Das Passwort ist unverändert.'
		},
		settingsNote: 'Aussehen, Lesen, Filterregeln und Tastatur stehen unter Einstellungen.'
	},

	settings: {
		title: 'Einstellungen',
		tabs: {
			look: 'Aussehen',
			reading: 'Lesen',
			rules: 'Filterregeln',
			keys: 'Tastatur'
		},
		accountNote:
			'Passwort, zweiter Faktor, Apps und Einladungen stehen unter Kontoeinstellungen, im Menü des Kontos.',
		theme: 'Farbschema',
		themes: { system: 'Wie das System', light: 'Hell', dark: 'Dunkel' },
		accent: 'Akzentfarbe',
		accents: {
			red: 'Rot',
			blue: 'Blau',
			green: 'Grün',
			orange: 'Orange',
			purple: 'Violett',
			graphite: 'Graphit'
		},
		density: 'Dichte der Liste',
		densities: { compact: 'Kompakt', comfortable: 'Luftig' },
		sidebarSide: 'Seitenleiste',
		sidebarSides: { start: 'Links', end: 'Rechts' },
		textSize: 'Schriftgröße der Artikel, auf diesem Gerät',
		textSizes: { small: 'Klein', medium: 'Mittel', large: 'Groß' },
		readingFont: 'Schrift der Artikel',
		readingFonts: { sans: 'Serifenlos', serif: 'Mit Serifen' },
		counters: 'Ungelesen-Zahlen',
		counterStyles: { parens: 'In Klammern', badge: 'Als Plaketten' },
		language: 'Sprache',
		languageAuto: 'Wie der Browser',
		view: 'Ansicht',
		views: { list: 'Liste', expanded: 'Erweitert', split: 'Drei Bereiche', magazine: 'Magazin' },
		markOnScroll: 'Artikel in der erweiterten Ansicht beim Vorbeiscrollen als gelesen markieren',
		teasers: 'In der Liste nach dem Titel die ersten Worte des Textes zeigen',
		wakeLock: 'Bildschirm anlassen, solange rueder offen ist',
		wakeLockMissing: 'Dieser Browser kann den Bildschirm nicht anlassen.',
		note: 'Änderungen gelten sofort, liegen bei deinem Konto und gelten auf jedem Gerät.',
		noteDemo: 'Änderungen gelten sofort und bleiben in diesem Browser.',
		apps: {
			intro:
				'Andere Feedreader-Apps können dein Konto über die Google-Reader-API nutzen. Jede bekommt ein eigenes App-Passwort, das du jederzeit widerrufen kannst.',
			none: 'Noch ist keine App eingerichtet.',
			made: (when) => `eingerichtet ${when}`,
			used: (when) => `zuletzt benutzt ${when}`,
			unused: 'noch nicht benutzt',
			revoke: 'Widerrufen',
			revokeName: (name) => `App-Passwort ${name} widerrufen`,
			revokeTitle: 'App-Passwort widerrufen?',
			revokeText: (name) =>
				`Das App-Passwort „${name}“ widerrufen? Die App kann sich damit nicht mehr anmelden.`,
			add: 'App einrichten',
			full: (max) =>
				`Ein Konto hat höchstens ${n(max)} App-Passwörter. Widerrufe eines, um eine weitere App einzurichten.`,
			choose: 'Welche App möchtest du nutzen?',
			website: (app) => `Website von ${app}`,
			other: 'Eine andere App',
			otherHint: 'Jede App, die die Google-Reader-API oder FreshRSS anbietet.',
			platforms: {
				apple: 'Mac, iPhone und iPad',
				android: 'Android'
			},
			name: 'Name des App-Passworts',
			password: 'Dein Passwort',
			code: 'Code deiner Authenticator-App oder ein Wiederherstellungscode',
			create: 'App-Passwort erstellen',
			creating: 'Einen Moment …',
			back: 'Zurück',
			how: {
				netnewswire:
					'Öffne in NetNewsWire die Einstellungen (Settings), dann Accounts, füge ein Konto hinzu (auf dem Mac mit +) und wähle FreshRSS. Trage unten den Namen als Login ein (auf iPhone und iPad: Username or Email), das App-Passwort als Password und die Serveradresse als API URL.',
				readyou:
					'Öffne in Read You Settings, Accounts, Add accounts, und wähle Google Reader. Trage die Serveradresse von unten als Server URL ein, den Namen als Username und das App-Passwort als Password.',
				other:
					'Füge in deiner App ein Konto der Art „Google Reader API“ hinzu oder, wo es das nicht gibt, „FreshRSS“. Trage Serveradresse, Name und App-Passwort von unten ein.'
			},
			ownIcons: (app) =>
				`Datenschutz: ${app} lädt die Symbole deiner Feeds selbst, von den Websites der Feeds, und die sehen dabei deine IP-Adresse. Artikel und ihre Bilder kommen nur über rueder.`,
			shotsTitle: 'Schritt für Schritt, mit Bildern',
			shots: {
				readyou: [
					'Tippe oben links auf das Zahnrad.',
					'Öffne Accounts.',
					'Tippe auf Add accounts.',
					'Wähle Google Reader.',
					'Trage die Serveradresse als Server URL ein, den Namen als Username und das App-Passwort als Password, dann tippe auf Add.'
				],
				netnewswire: [
					'Auf dem Mac: Öffne die Einstellungen (⌘,), dann Accounts, und klicke unten links auf +.',
					'Wähle FreshRSS und klicke auf Continue.',
					'Trage den Namen als Login, das App-Passwort als Password und die Serveradresse als API URL ein und klicke auf Create.'
				]
			},
			shotAlt: (app, step) => `${app}, Schritt ${n(step)}`,
			server: 'Serveradresse',
			user: 'Name',
			secret: 'App-Passwort',
			copy: (what) => `${what} kopieren`,
			copied: 'Kopiert',
			once: 'Das App-Passwort wird nur jetzt gezeigt. Geht es verloren, widerrufe es und erstelle ein neues.',
			waiting: 'Warte darauf, dass sich die App anmeldet …',
			connected: 'Verbunden: Die App hat sich angemeldet.',
			done: 'Fertig',
			refusals: {
				wrongPassword: 'Das Passwort stimmt nicht.',
				codeNeeded:
					'Gib auch einen Code deiner Authenticator-App oder einen Wiederherstellungscode ein, oder bestätige mit einem Passkey.',
				wrongCode: 'Dieser Code stimmt nicht. Codes wechseln alle 30 Sekunden.',
				loginAgain:
					'Dein Konto hat noch kein Passwort und keinen zweiten Faktor. Melde dich neu an und lege das App-Passwort innerhalb von zehn Minuten an.',
				tooManyApps: 'Ein Konto hat höchstens 20 App-Passwörter.',
				tooMany: 'Zu viele falsche Versuche. Versuch es in ein paar Minuten noch einmal.',
				unreachable: 'Der Server antwortet nicht. Versuch es gleich noch einmal.'
			}
		},
		secondFactor: {
			title: 'Zweiter Faktor',
			intro:
				'Mit einem zweiten Faktor braucht der Login auch einen Code aus einer Authenticator-App oder einen Passkey.',
			app: 'Authenticator-App',
			on: 'An.',
			left: (count) =>
				`${n(count)} ${plural(count, { one: 'Wiederherstellungscode', other: 'Wiederherstellungscodes' })} übrig.`,
			off: 'Aus.',
			byPasskeys: 'Nicht eingerichtet. Deine Passkeys halten den zweiten Faktor an.',
			adminNeeds:
				'Auf diesem Server sind Admins nur mit zweitem Faktor Admins. Richte ihn ein oder melde dich mit seinem Code neu an, um den Serverstatus zu sehen.',
			password: 'Dein Passwort',
			start: 'Einrichten',
			scan: 'Scanne diesen Code mit deiner Authenticator-App oder tippe den Schlüssel darunter ein.',
			qr: 'QR-Code für die Authenticator-App',
			larger: 'QR-Code größer zeigen',
			smaller: 'QR-Code kleiner zeigen',
			key: 'Schlüssel',
			copyKey: 'Schlüssel kopieren',
			copied: 'Kopiert',
			code: 'Der Code, den die App gerade zeigt',
			codeOrRecovery: 'Code der App oder ein Wiederherstellungscode',
			confirm: 'Bestätigen',
			cancel: 'Abbrechen',
			codesTitle: 'Deine Wiederherstellungscodes',
			codesIntro:
				'Jeder bringt dich einmal ohne Handy hinein. Bewahre sie sicher auf: Sie werden nur jetzt gezeigt.',
			copyCodes: 'Codes kopieren',
			codesDone: 'Ich habe sie aufbewahrt',
			switchOff: 'Ausschalten',
			switchOffNote: 'Der Login braucht dann wieder nur das Passwort.',
			switchOffNoteKeys: 'Deine Passkeys halten den zweiten Faktor an.',
			startWithPasskey: 'Mit Passkey einrichten',
			switchOffWithPasskey: 'Mit Passkey ausschalten',
			refusals: {
				wrongPassword: 'Das Passwort stimmt nicht.',
				codeNeeded:
					'Deine Passkeys halten den zweiten Faktor an. Gib dazu einen Wiederherstellungscode ein.',
				wrongCode: 'Dieser Code stimmt nicht. Codes wechseln alle 30 Sekunden.',
				loginAgain:
					'Dein Konto hat noch kein Passwort und keinen zweiten Faktor. Melde dich neu an und richte die App innerhalb von zehn Minuten ein.',
				tooMany: 'Zu viele falsche Versuche. Versuch es in ein paar Minuten noch einmal.',
				unreachable: 'Der Server antwortet nicht. Versuch es gleich noch einmal.'
			}
		},
		passkeys: {
			title: 'Passkeys',
			intro:
				'Mit einem Passkey meldest du dich ohne Name und Passwort an, mit der PIN, dem Fingerabdruck oder dem Gesicht, nach dem dein Gerät fragt. Er zählt als zweiter Faktor.',
			once: 'Mit einem Passkey öffnet dein Passwort allein dein Konto nicht mehr.',
			none: 'Noch kein Passkey.',
			made: (when) => `hinzugefügt ${when}`,
			used: (when) => `zuletzt benutzt ${when}`,
			unused: 'noch nicht benutzt',
			add: 'Passkey hinzufügen',
			name: 'Name, etwa das Gerät',
			defaultName: 'Passkey',
			password: 'Dein Passwort',
			code: 'Code deiner Authenticator-App oder ein Wiederherstellungscode',
			create: 'Passkey anlegen',
			working: 'Folge deinem Browser …',
			cancel: 'Abbrechen',
			remove: 'Entfernen',
			removeName: (name) => `Den Passkey ${name} entfernen`,
			confirmRemove: 'Passkey entfernen',
			full: (max) => `Ein Konto hat höchstens ${n(max)} Passkeys.`,
			or: 'oder',
			confirmWith: 'Mit Passkey bestätigen',
			codesTitle: 'Deine Wiederherstellungscodes',
			codesIntro:
				'Dein erster Passkey hat den zweiten Faktor eingeschaltet. Jeder Code bringt dich einmal hinein, falls du dein Gerät verlierst. Bewahre sie sicher auf: Sie werden nur jetzt gezeigt.',
			copyCodes: 'Codes kopieren',
			copied: 'Kopiert',
			codesDone: 'Ich habe sie aufbewahrt',
			refusals: {
				cancelled: 'Das Fenster des Browsers wurde geschlossen, bevor der Passkey benutzt wurde.',
				known: 'Dieses Gerät hat schon einen Passkey für dein Konto.',
				failed: 'Dieser Browser oder dieses Gerät konnte keinen Passkey anlegen oder benutzen.',
				wrong: 'Der Passkey wurde nicht angenommen. Versuch es noch einmal.',
				wrongPassword: 'Das Passwort stimmt nicht.',
				codeNeeded:
					'Dein Konto hat einen zweiten Faktor. Gib dazu einen Code deiner App oder einen Wiederherstellungscode ein, oder bestätige mit einem Passkey.',
				wrongCode: 'Dieser Code stimmt nicht. Codes wechseln alle 30 Sekunden.',
				tooManyPasskeys: 'Ein Konto hat höchstens 10 Passkeys.',
				loginAgain:
					'Dein Konto hat noch kein Passwort und keinen zweiten Faktor. Melde dich neu an und füge deinen ersten Passkey innerhalb von zehn Minuten hinzu.',
				tooMany: 'Zu viele falsche Versuche. Versuch es in ein paar Minuten noch einmal.',
				unreachable: 'Der Server antwortet nicht. Versuch es gleich noch einmal.'
			}
		},
		reports: {
			send: 'Fehlerberichte aus diesem Browser an diesen Server schicken',
			intro: 'Wenn auf der Seite etwas schiefgeht, erfahren die Admins dieses Servers davon.',
			what: 'Ein Bericht enthält:',
			holds: [
				'die Meldung des Fehlers, ohne Adressen und ohne Zahlen, die etwas benennen',
				'wo in den eigenen Dateien von rueder er auftrat',
				'die Version von rueder und deinen Browser mit seiner Hauptversion'
			],
			never:
				'Nie, was du liest, deine Feeds, Labels oder Regeln. Berichte verschwinden nach 30 Tagen.',
			off: 'Ausschalten löscht die Berichte, die du geschickt hast.'
		}
	},

	rules: {
		intro:
			'Regeln blenden Artikel aus oder markieren sie als gelesen, sobald sie ankommen. Ausgeblendete Artikel zählen nicht als ungelesen und bleiben unter „Von Filtern ausgeblendet“.',
		none: 'Noch keine Regeln.',
		add: 'Regel hinzufügen',
		new: 'Neue Regel',
		change: 'Regel ändern',
		on: 'An',
		scope: 'In',
		scopeAll: 'Alle Feeds',
		scopeFolder: (title) => `Ordner: ${title}`,
		scopeFeed: (title) => `Feed: ${title}`,
		field: 'Feld',
		fields: { any: 'Alles', title: 'Titel', content: 'Text', author: 'Autor', tag: 'Schlagwort' },
		match: 'Vergleich',
		matches: {
			contains: 'enthält',
			word: 'enthält das Wort',
			starts: 'beginnt mit',
			ends: 'endet mit',
			regex: 'passt zum regulären Ausdruck',
			all: 'jeder Artikel, was immer darin steht'
		},
		pattern: 'Gesuchter Text',
		action: 'Dann',
		actions: { hide: 'den Artikel ausblenden', read: 'als gelesen markieren' },
		preview: (count, total) => `Trifft jetzt auf ${n(count)} von ${n(total)} Artikeln hier zu.`,
		regexTip:
			'Reguläre Ausdrücke werden gelesen wie in Rust, ohne auf Groß- und Kleinschreibung zu achten.',
		regexBuilder: 'Auf regex101 bauen und ausprobieren',
		invalid: 'Das ist kein gültiger regulärer Ausdruck.',
		empty: 'Gib den gesuchten Text ein.',
		checking: 'Es wird nachgesehen, was die Regel träfe …',
		hits: (count) => `${n(count)} Treffer`,
		summary: (field, match, pattern, action) => `${field} ${match} „${pattern}“: ${action}`,
		summaryAll: (action) => `Jeder Artikel: ${action}`
	},

	keys: {
		title: 'Tastaturkürzel',
		note: 'Deine Tasten liegen bei den Einstellungen. Enter, Escape und g bleiben, wie sie sind.',
		change: (what) => `Taste ändern für: ${what}`,
		changeShort: 'Ändern',
		press: 'Taste drücken …',
		taken: (key, other) => `${key} ist schon die Taste für: ${other}`,
		fixed: (key) => `${key} lässt sich keinem Kürzel geben.`,
		reset: 'Zurück zu den Tasten von rueder',
		groups: { articles: 'Artikel', lists: 'Listen', go: 'Gehe zu', app: 'Überall' },
		next: 'Nächster Artikel, geöffnet',
		previous: 'Vorheriger Artikel, geöffnet',
		nextCursor: 'Nächster Artikel, ohne ihn zu öffnen',
		previousCursor: 'Vorheriger Artikel, ohne ihn zu öffnen',
		toggle: 'Artikel öffnen oder schließen',
		star: 'Markierung setzen oder entfernen',
		read: 'Als gelesen oder ungelesen markieren',
		original: 'Original in einem neuen Tab öffnen',
		markAll: 'Alle als gelesen markieren',
		refresh: 'Liste aktualisieren',
		unreadOnly: 'Nur ungelesene oder alle Artikel',
		listView: 'Listenansicht',
		expandedView: 'Erweiterte Ansicht',
		splitView: 'Drei Bereiche',
		magazineView: 'Magazin',
		goHome: 'Startseite',
		goAll: 'Alle Artikel',
		goUnread: 'Ungelesene Artikel',
		goStarred: 'Markierte Artikel',
		search: 'Suchen',
		sidebar: 'Seitenleiste ein- oder ausblenden',
		help: 'Diese Übersicht',
		then: 'dann'
	},

	labels: {
		title: 'Labels',
		add: 'Neues Label',
		name: 'Name des Labels',
		none: 'Noch keine Labels.',
		actions: (title) => `Aktionen für das Label ${title}`,
		rename: 'Umbenennen',
		color: 'Farbe',
		colors: ['Rot', 'Orange', 'Gelb', 'Grün', 'Türkis', 'Blau', 'Lila', 'Grau'],
		remove: 'Label löschen',
		toRemove: 'Label löschen …',
		removeTitle: 'Label löschen?',
		removeText: (title) =>
			`Das Label „${title}“ löschen? Es verschwindet von allen Artikeln, die es tragen.`,
		show: 'Labels anzeigen',
		hide: 'Labels ausblenden',
		forArticle: 'Labels',
		set: (title) => `Label: ${title}`
	},

	subscribe: {
		title: 'Feed abonnieren',
		address: 'Adresse des Feeds oder der Website',
		find: 'Feeds suchen',
		finding: 'Suche …',
		note: 'Die Demo kann nichts abrufen, der Feed bleibt deshalb leer.',
		found: (count) =>
			count === 1 ? 'Dort gibt es einen Feed:' : `Dort gibt es ${n(count)} Feeds:`,
		none: 'Unter dieser Adresse gibt es keinen Feed.',
		movedTo: (url) => `Die Website hat die Anfrage weitergeleitet an ${url}.`,
		loginWall:
			'Manche Websites schicken alle, die nicht eingeloggt sind, auf ihre Login-Seite. Ihre Feeds lassen sich dann nicht lesen.',
		subscribed: 'Abonniert',
		show: 'Zeigen',
		untitled: 'Ohne Namen',
		page: 'Eine Website ohne Feed: rueder macht einen daraus, nur mit Titeln und Anrissen.',
		folder: 'In den Ordner',
		topLevel: 'Kein Ordner',
		add: 'Abonnieren',
		adding: 'Abonniere …',
		refused: 'Das hat nicht geklappt.',
		notAddress: 'Das ist keine Adresse einer Webseite oder eines Feeds.',
		busy: (seconds) =>
			seconds
				? `Zu viele Abfragen auf einmal. Versuch es in ${n(seconds)} ${plural(seconds, { one: 'Sekunde', other: 'Sekunden' })} wieder.`
				: 'Zu viele Abfragen auf einmal. Versuch es gleich noch einmal.',
		noFetching: 'Dieser Server ruft keine Feeds ab.',
		tooLarge: (megabytes) => `Die Datei ist größer als ${n(megabytes)} MB.`,
		unreachable: 'Der Server antwortet nicht. Versuch es gleich noch einmal.'
	},

	opml: {
		title: 'Import und Export',
		intro: 'Bring deine Abos aus einem anderen Feedreader als OPML-Datei mit, oder nimm sie mit.',
		import: 'OPML-Datei importieren',
		importing: 'Importiere …',
		refused:
			'Diese Datei lässt sich nicht übernehmen: Sie ist keine OPML-Datei, oder sie enthält mehr, als ein Konto haben darf.',
		imported: (feeds, folders) =>
			`${n(feeds)} ${plural(feeds, { one: 'neuer Feed', other: 'neue Feeds' })} und ${n(folders)} ${plural(folders, { one: 'neuer Ordner', other: 'neue Ordner' })}.`,
		known: (count) =>
			`${n(count)} ${plural(count, { one: 'Feed war', other: 'Feeds waren' })} schon abonniert.`,
		skipped: (count) =>
			`${n(count)} ${plural(count, { one: 'Eintrag wurde', other: 'Einträge wurden' })} ausgelassen, weil sie keine lesbaren Feeds sind.`,
		later: 'Ihre Artikel kommen mit der nächsten Runde des Abrufs.',
		export: 'Als OPML exportieren'
	},

	removeAccount: {
		title: 'Konto löschen',
		intro:
			'Damit löschst du dein Konto auf diesem rueder endgültig. Das lässt sich nicht rückgängig machen.',
		goes: 'Mit ihm gehen: deine Sitzungen auf allen Geräten, deine Abos und Ordner, was du gelesen hast, Sterne, Labels, Filterregeln, Einstellungen, Fehlerberichte, Einladungen und die Verknüpfung mit Single Sign-on.',
		stays:
			'Feeds bleiben für die anderen, die sie lesen. Willst du dein Konto vorher mitnehmen, nimm „Umzug“.',
		password: 'Dein Passwort',
		name: (name) => `Gib zur Bestätigung deinen Namen ein, ${name}`,
		code: 'Code aus deiner App oder ein Wiederherstellungscode',
		submit: 'Mein Konto endgültig löschen',
		wrong: 'Das stimmt nicht. Gelöscht wurde nichts.',
		codeNeeded:
			'Dein Konto hat einen zweiten Faktor. Gib dazu einen Code aus deiner App oder einen Wiederherstellungscode ein, oder bestätige mit einem Passkey.',
		busy: (minutes) =>
			`Zu viele falsche Versuche. Versuch es in ${n(minutes)} ${plural(minutes, { one: 'Minute', other: 'Minuten' })} wieder.`,
		unreachable: 'Der Server antwortet nicht. Gelöscht wurde nichts.'
	},

	move: {
		intro:
			'Nimm dein Konto zu einem anderen rueder mit, oder hol es von dort hierher, in einer Datei.',
		howItWorks:
			'Ein Import fügt zu dem hinzu, was hier ist, und nimmt nichts weg. Deine Einstellungen werden die aus der Datei.',
		notInIt: 'Nicht in der Datei: dein Passwort, deine Sitzungen und die Texte der Artikel.',
		export: 'Konto exportieren',
		import: 'Kontodatei importieren',
		importing: 'Importiere …',
		refused:
			'Diese Datei lässt sich nicht übernehmen: Sie ist keine Kontodatei, die dieser rueder lesen kann, oder sie enthält mehr, als ein Konto haben darf.',
		feeds: (feeds, known) =>
			`${n(feeds)} ${plural(feeds, { one: 'neuer Feed', other: 'neue Feeds' })}, ${n(known)} schon abonniert.`,
		folders: (count) =>
			`${n(count)} ${plural(count, { one: 'neuer Ordner', other: 'neue Ordner' })}.`,
		articles: (found) => `${n(found)} Artikel hier gefunden.`,
		missing: (count) =>
			`${n(count)} Artikel ${plural(count, { one: 'war', other: 'waren' })} hier nicht zu finden; was du davon gelesen, mit Stern oder mit Labels versehen hattest, geht verloren.`,
		marks: (labels, rules) =>
			`${n(labels)} ${plural(labels, { one: 'neues Label', other: 'neue Labels' })} und ${n(rules)} ${plural(rules, { one: 'neue Filterregel', other: 'neue Filterregeln' })}.`,
		skipped: (count) =>
			`${n(count)} ${plural(count, { one: 'Eintrag', other: 'Einträge' })} der Datei ließen sich nicht übernehmen.`,
		settings: 'Deine Einstellungen sind jetzt die aus der Datei.',
		later:
			'Neue Feeds bringen ihre Artikel mit der nächsten Runde des Abrufs. Was du gelesen hattest, bleibt gelesen.',
		busy: (seconds) =>
			seconds
				? `Zu viele Importe. Versuch es in ${n(Math.ceil(seconds / 60))} ${plural(Math.ceil(seconds / 60), { one: 'Minute', other: 'Minuten' })} wieder.`
				: 'Zu viele Importe. Versuch es später noch einmal.'
	},

	status: {
		title: 'Serverstatus',
		open: 'Serverstatus',
		loading: 'Frage den Server …',
		failed: 'Der Server antwortet nicht. Versuch es gleich noch einmal.',
		refresh: 'Aktualisieren',
		asOf: (time) => `Stand ${time}. Gezählt wird die letzte Stunde.`,
		demo: 'Erfunden, denn hier gibt es keinen Server.',
		empty: '–',
		on: 'An',
		off: 'Aus',
		took: (median, p95) => `Median ${median}, 95 % in ${p95}`,
		hintsTitle: 'Einen Blick wert',
		allWell: 'Nichts fällt auf.',
		hints: {
			slowRoute: (route, took) =>
				`${route} ist langsam: Jede zwanzigste Anfrage braucht länger als ${took}.`,
			serverErrors: (route, count) =>
				`${route} hat ${n(count)}-mal mit einem Fehler des Servers geantwortet.`,
			poolBusy: (size) =>
				`Alle ${n(size)} Verbindungen zur Datenbank sind belegt, Anfragen warten auf eine.`,
			fetchBacklog: (count, late) =>
				`${n(count)} ${plural(count, { one: 'Feed wird', other: 'Feeds werden' })} zu spät abgerufen, der späteste um ${late}.`,
			feedsFailing: (failing, subscribed) =>
				`${n(failing)} von ${n(subscribed)} Feeds schlagen fehl.`,
			notFetching: 'Der Server ruft keine Feeds ab. Steht FETCH auf off?',
			fetchPaceFull: (most) =>
				`Jede Runde nimmt so viele Feeds, wie sie darf, und trotzdem warten Feeds: Der Takt erlaubt ${n(most)} Abrufe je Stunde. FETCH_ROUND, FETCH_AT_ONCE und FETCH_EVERY stellen ihn ein.`,
			cacheMisses: (share) =>
				`Die Datenbank findet nur ${share} dessen, was sie liest, im Speicher; mehr shared_buffers würden helfen.`,
			databaseLarge: (size, warn) =>
				`Die Datenbank ist auf ${size} gewachsen; DATABASE_WARN_GB warnt ab ${warn}. „rueder retention set“ lässt alte Artikel oder ihre Texte gehen.`,
			longQuery: (took) => `Eine Abfrage läuft seit ${took}.`,
			imageCacheFull: (share) => `Der Bild-Cache ist zu ${share} voll.`,
			errors: (count) => `Der Server hat in der letzten Stunde ${n(count)} Fehler geloggt.`,
			limited: (count) =>
				`${n(count)} ${plural(count, { one: 'Anfrage wurde', other: 'Anfragen wurden' })} als zu viele abgewiesen.`,
			browserErrors: (count) =>
				`Browser haben am letzten Tag ${n(count)} ${plural(count, { one: 'Fehler', other: 'verschiedene Fehler' })} gemeldet.`,
			reportedFeeds: (count) =>
				`Leser haben ${n(count)} ${plural(count, { one: 'Feed', other: 'Feeds' })} gemeldet, ${plural(count, { one: 'der', other: 'die' })} nicht gesperrt ${plural(count, { one: 'ist', other: 'sind' })}.`
		},
		build: {
			title: 'Build',
			commit: 'Commit',
			dirty: (commit) => `${commit}, mit eigenen Änderungen`,
			branch: 'Branch',
			tag: 'Tag',
			committed: 'Commit vom',
			where: 'Läuft',
			container: 'in einem Container',
			host: 'direkt auf der Maschine',
			target: 'Für',
			profile: 'Kompiliert',
			profileValue: (profile, level) => `${profile}, Optimierung ${level}`,
			ci: 'Gebaut von',
			ciValue: 'einem Lauf der CI',
			byHand: 'Hand'
		},
		server: {
			title: 'Server',
			version: 'Version',
			running: 'Läuft seit',
			memory: 'Speicher',
			accounts: 'Konten',
			feeds: 'Feeds',
			feedsValue: (fetched, all) => `${n(fetched)} abgerufen, ${n(all)} insgesamt`,
			articles: 'Artikel',
			articlesValue: (count) => `etwa ${n(count)}`,
			live: 'Offene Tabs'
		},
		database: {
			title: 'Datenbank',
			pool: 'Verbindungen von rueder',
			poolValue: (size, idle, max) => `${n(size)} offen, ${n(idle)} frei, höchstens ${n(max)}`,
			connections: 'Alle Verbindungen',
			size: 'Größe',
			sizeWarn: (size, warn) => `${size}, Warnung ab ${warn}`,
			hitRatio: 'Aus dem Speicher gelesen',
			deadlocks: 'Deadlocks',
			longest: 'Längste laufende Abfrage',
			tables: 'Größte Tabellen',
			table: 'Tabelle',
			bytes: 'Größe',
			rows: 'Zeilen, etwa'
		},
		fetcher: {
			title: 'Abruf der Feeds',
			state: 'Abruf',
			lastRound: 'Letzte Runde',
			lastRoundValue: (ago, feeds, took) => `${ago}: ${n(feeds)} Feeds in ${took}`,
			fetches: 'Abrufe',
			fetchesValue: (fetched, unchanged, failed) =>
				`${n(fetched)} mit Inhalt, ${n(unchanged)} unverändert, ${n(failed)} fehlgeschlagen`,
			broken: 'An der Datenbank gescheitert',
			newArticles: 'Neue Artikel',
			took: 'Zeit je Abruf',
			overdue: 'Zu spät abgerufen',
			overdueValue: (count, late) => `${n(count)}, der späteste um ${late}`,
			waiting: 'Noch nie abgerufen',
			pace: 'Takt',
			paceValue: (round, every, atOnce, most) =>
				`${n(round)} Feeds alle ${every}, ${n(atOnce)} gleichzeitig: höchstens ${n(most)} je Stunde`,
			perHour: 'Abrufe in der letzten Stunde',
			behind: 'Rückstand',
			behindValue: (late) => `der Feed, der am längsten wartet, ist ${late} über seiner Zeit`,
			notBehind: 'Nichts wartet',
			failing: 'Fehlschlagende Feeds, nach Grund',
			noneFailing: 'Kein Feed schlägt fehl.',
			feeds: (count) => `${n(count)} ${plural(count, { one: 'Feed', other: 'Feeds' })}`,
			failures: {
				status: (code) =>
					code ? `Die Seite antwortet mit ${code}` : 'Die Seite antwortet mit einem Fehler',
				timeout: 'Die Seite braucht zu lange',
				blocked: 'Die Adresse liegt in einem Netz, aus dem rueder nicht abruft',
				dns: 'Der Name hat keine Adresse',
				network: 'Keine Verbindung, oder sie bricht ab',
				too_large: 'Zu groß',
				redirects: 'Zu viele Weiterleitungen, oder eine kaputte',
				unreadable: 'Kein Feed, den rueder lesen kann',
				other: 'Etwas anderes'
			}
		},
		finder: {
			title: 'Feed-Suche',
			state: 'Adressen ansehen',
			lookups: 'Suchen',
			lookupsValue: (found, none, failed) =>
				`${n(found)} mit Feeds, ${n(none)} ohne, ${n(failed)} fehlgeschlagen`,
			limited: 'Über dem Limit des Kontos',
			took: 'Zeit je Suche'
		},
		rssifier: {
			title: 'Websites ohne Feed',
			state: 'RSSifier',
			pages: 'Gelesene Websites',
			pagesValue: (pages, failing) => `${n(pages)}, davon ${n(failing)} mit Fehler`,
			used: 'Verbrauch des Tokens',
			usedValue: (requests, fetches, underWay) =>
				`${n(requests)} Anfragen in der letzten Minute, ${n(fetches)} Seiten in der letzten Stunde abgerufen, ${n(underWay)} laufen gerade`,
			unanswered: (why) => `RSSifier antwortet nicht: ${why}`,
			limits: 'Limits des Tokens',
			limitsValue: (perMinute, perHour, atOnce) =>
				`${perMinute} je Minute, ${perHour} Seiten je Stunde, ${atOnce} gleichzeitig`,
			noLimit: 'unbegrenzt'
		},
		images: {
			title: 'Bild-Proxy',
			state: 'Proxy',
			cache: 'Cache',
			cacheValue: (used, max) => `${used} von ${max}`,
			served: 'Bilder',
			servedValue: (cached, fetched) => `${n(cached)} aus dem Cache, ${n(fetched)} abgerufen`,
			refused: 'Abgelehnt',
			refusedValue: (source, notImage, tooLarge, notFound) =>
				`${n(source)} Quelle fehlgeschlagen, ${n(notImage)} kein Bild, ${n(tooLarge)} zu groß, ${n(notFound)} falsche Adresse`,
			took: 'Zeit je abgerufenem Bild',
			failingSources: 'Vorerst gemiedene Quellen'
		},
		requests: {
			title: 'Anfragen',
			all: 'Alle Anfragen',
			allValue: (count, took) => `${n(count)}, ${took}`,
			answers: 'Antworten',
			answersValue: (fine, refused, errors) =>
				`${n(fine)} in Ordnung, ${n(refused)} abgelehnt, ${n(errors)} Fehler des Servers`,
			route: 'Route',
			count: 'Anzahl',
			median: 'Median',
			p95: '95 %',
			max: 'Längste',
			errors: 'Fehler',
			none: 'Keine Anfragen in der letzten Stunde.'
		},
		problems: {
			title: 'Warnungen und Fehler',
			counts: (errors, warnings) =>
				`In der letzten Stunde ${n(errors)} Fehler und ${n(warnings)} ${plural(warnings, { one: 'Warnung', other: 'Warnungen' })}.`,
			none: 'Seit dem Start wurde nichts geloggt.',
			error: 'Fehler',
			warning: 'Warnung',
			times: (count, last) => (count > 1 ? `${n(count)}-mal, zuletzt ${last}` : last)
		},
		browsers: {
			title: 'Fehler in Browsern',
			off: 'Dieser Server nimmt keine Fehlerberichte an (CLIENT_REPORTS=off).',
			consenting: (count) =>
				`${n(count)} ${plural(count, { one: 'Konto schickt', other: 'Konten schicken' })} Berichte. Fehler bleiben 30 Tage nach ihrem letzten Auftreten.`,
			none: 'Kein Browser hat einen Fehler gemeldet.',
			kinds: {
				error: 'Fehler',
				rejection: 'Fehlgeschlagenes Promise',
				component: 'Teil der Seite',
				request: 'Anfrage'
			},
			hits: (count, accounts, last) =>
				`${n(count)}-mal in ${n(accounts)} ${plural(accounts, { one: 'Konto', other: 'Konten' })}, zuletzt ${last}`,
			where: (versions, browsers) => `Version ${versions} · ${browsers}`
		},
		reported: {
			title: 'Gemeldete Feeds',
			text: 'Wer gemeldet hat, steht hier nicht. „rueder feed block <adresse>“ sperrt einen Feed für alle, „rueder feed unblock <adresse>“ hebt die Sperre auf.',
			none: 'Niemand hat einen Feed gemeldet.',
			reports: (count, last) =>
				`${n(count)} ${plural(count, { one: 'Meldung', other: 'Meldungen' })}, zuletzt ${last}`,
			blocked: 'Gesperrt'
		}
	},

	update: {
		ready: 'Eine neue Version von rueder ist da.',
		reload: 'Neu laden',
		later: 'Später'
	},

	crash: {
		title: 'Auf dieser Seite ist etwas schiefgegangen.',
		text: 'Lade die Seite neu, um weiterzumachen. Was du gelesen und geändert hast, ist auf dem Server gespeichert.',
		reload: 'Neu laden'
	},

	demo: {
		badge: 'Demo',
		note: 'Eine Demo mit erfundenen Feeds. Nichts wird auf einem Server gespeichert.',
		arrive: 'Einen Artikel ankommen lassen',
		pause: 'Neue Artikel anhalten',
		resume: 'Neue Artikel wieder ankommen lassen',
		revise: 'Den offenen Artikel ändern',
		revised: 'Nachtrag: Dieser Absatz wurde ergänzt, um die Versionen auszuprobieren.',
		reviseHint: 'Öffne zuerst einen Artikel.'
	}
};

export default de;
