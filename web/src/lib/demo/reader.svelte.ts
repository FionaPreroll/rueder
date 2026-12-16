// Everything the reader page shows and does, held in the browser, with made-up
// data. This stands in for the server in tests and in the build that runs without
// one (`pnpm build:single`, `pnpm dev:demo`): feeds, articles, what was read, the
// filter rules and the tree of folders live here, and "live updates" are made up on
// a timer. The rules for unread counts (unread.ts), filters (filters.ts) and the tree
// (tree.ts) are the ones the server follows.

import { compile, ruleMatches, type FilterRule, type RuleScope } from '#lib/filters.ts';
import type { Article, ArticleVersion, Feed, Label, Stream, TreeNode } from '#lib/model.ts';
import type {
	Abilities,
	ArticleInfo,
	ArticleSource,
	FeedInfo,
	FetchAgent,
	Found,
	Fresh,
	Imported,
	Moved,
	Reader,
	Resumed,
	RulePreview,
	ReportOutcome,
	ServerStatus,
	Subscribed
} from '#lib/reader.ts';
import {
	addFeed,
	addFolder,
	canGroup,
	canMove,
	feedIds,
	findNode,
	moveNode,
	groupFeeds,
	nudge,
	removeFeed,
	removeFolder,
	renameFolder,
	type DropPosition,
	type NudgeDirection
} from '#lib/tree.ts';
import {
	emptyState,
	isHidden,
	isRead,
	isStarred,
	markAllRead,
	markRead,
	markUnread,
	setHidden,
	setStarred,
	unreadCount,
	type FeedState
} from '#lib/unread.ts';
import { demoData, random, type DemoArticle, type DemoData } from './data.ts';
import { demoStatus } from './status.ts';

const PAGE = 40;

/** Unread articles the made-up account starts with, feed by feed in the order of the data. */
const startUnread = [3, 0, 2, 7, 1, 12, 18, 9, 1, 0, 4, 0, 2, 5];

/**
 * The made-up website without a feed of its own: any address on its host is found as
 * its news page, which the server would make a feed of.
 */
const WEBSITE = new URL('https://club.example/news');

/** What a reader typed, as an address of the web; without a scheme it is https. */
function webAddress(text: string): URL | null {
	const trimmed = text.trim();
	if (!trimmed || /\s/.test(trimmed)) return null;
	try {
		const url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
		const web =
			(url.protocol === 'https:' || url.protocol === 'http:') && url.hostname.includes('.');
		return web ? url : null;
	} catch {
		return null;
	}
}

export class DemoReader implements Reader {
	tree = $state.raw<TreeNode[]>([]);
	feeds = $state.raw<Record<string, Feed>>({});
	/** Articles per feed, oldest first. */
	articles = $state.raw<Record<string, DemoArticle[]>>({});
	states = $state.raw<Record<string, FeedState>>({});
	rules = $state.raw<FilterRule[]>([]);
	labels = $state.raw<Label[]>([]);
	/** The labels of each article, by its id. */
	articleLabels = $state.raw<Record<string, string[]>>({});
	/** Folders shown closed in the sidebar. */
	closed = $state.raw<ReadonlySet<string>>(new Set());

	stream = $state.raw<Stream>({ kind: 'home' });
	unreadOnly = $state(false);
	newestFirst = $state(true);
	query = $state('');
	/** The article the cursor is on, and the one that is open in the list view. */
	cursor = $state<string | null>(null);
	private opened = $state<string | null>(null);
	/** How many articles of the list are on the page; more come with scrolling. */
	limit = $state(PAGE);
	/** Whether made-up articles keep arriving. */
	live = $state(true);
	/** Counts the steps of the cursor, so the list can scroll to where it went. */
	moved = $state(0);

	// What only a reader with a server has, and what only this one has.
	readonly loading = false;
	/** Every made-up article is at hand, so a resumed list is there at once. */
	readonly resuming = false;
	readonly notice = null;
	readonly account = null;
	readonly can: Abilities = {
		oldestFirst: true,
		markOlder: true,
		subscribe: true,
		opml: false,
		move: false,
		status: true,
		reports: false,
		reportContent: false,
		fetching: true
	};
	/** The demo sends nothing anywhere. */
	readonly reportsConsent = null;
	/** The filter rules and the demo's own switches are this reader's own methods. */
	readonly filters = this;
	readonly demo = this;
	dismissNotice() {}
	/** The made-up articles are here, always. */
	readonly connection = { state: 'live' } as const;
	reconnect() {}
	readonly unsentChanges = 0;
	signOut() {}
	/** The demo has no operator, so no legal texts and no terms. */
	readonly legal = null;
	async acceptTerms() {
		return true;
	}
	/** The demo has nobody to report to. */
	async reportContent(): Promise<ReportOutcome> {
		return 'unreachable';
	}
	/** The demo keeps the settings in the browser only. */
	saveSettings() {}
	/** Every made-up article has its text with it. */
	load() {}

	/** Per feed, the newest article the list shows; later ones wait behind "N new articles". */
	private shownUpto = $state.raw<Record<string, number>>({});
	/** Read while this list was up; an unread-only list keeps them until it is refreshed. */
	private kept = $state.raw<ReadonlySet<string>>(new Set());
	/** Where the article the cursor was on was, after it went from the unread items. */
	private hole: number | null = null;
	/** Set back to unread by hand; scrolling past does not mark these as read again. */
	private pinned = new Set<string>();

	private data: DemoData;
	private now: () => number;
	private rng = random(42);
	private folderCount = 0;
	private labelsMade = 0;
	private feedCount = 0;
	/** The feeds subscribed to here, by their address. */
	private addresses = new Map<string, string>();
	/** The names the feeds had before the reader gave them one. */
	private ownTitles = new Map<string, string>();
	/** The feeds that are said to be fetched as a browser. */
	private asBrowser = new Set<string>();
	/** The shortest time between two fetches the made-up admin set, in seconds, by feed. */
	private minIntervals = new Map<string, number>();

	constructor(now: () => number = Date.now, data: DemoData = demoData(now())) {
		this.now = now;
		this.data = data;
		this.tree = data.tree;
		this.feeds = data.feeds;
		this.articles = data.articles;
		this.rules = data.rules;
		this.labels = data.labels;
		const tagesbote = data.articles['feed-tagesbote'] ?? [];
		const [last, before] = [tagesbote.at(-1), tagesbote.at(-2)];
		if (last) this.articleLabels = { [last.id]: ['label-later'] };
		if (before)
			this.articleLabels = { ...this.articleLabels, [before.id]: ['label-later', 'label-work'] };

		const states: Record<string, FeedState> = {};
		Object.values(data.feeds).forEach((feed, index) => {
			const unread = Math.min(startUnread[index % startUnread.length], feed.lastSeq);
			let state = markAllRead(emptyState(), feed.lastSeq - unread);
			// A few exceptions from the mark, as real reading leaves them.
			if (unread >= 4) state = markRead(state, feed.lastSeq - 1);
			if (index % 3 === 0 && state.readUpto > 4) state = markUnread(state, state.readUpto - 3);
			if (index % 2 === 0 && feed.lastSeq > 6) state = setStarred(state, feed.lastSeq - 5, true);
			states[feed.id] = state;
		});
		this.states = states;
		this.applyRules();
		this.showNew();
	}

	// What is where

	/** The feeds a stream draws from, in the order of the tree. */
	feedsOf(stream: Stream): string[] {
		switch (stream.kind) {
			case 'home':
				return [];
			case 'feed':
				return this.feeds[stream.id] ? [stream.id] : [];
			case 'folder': {
				const folder = findNode(this.tree, stream.id);
				return folder?.kind === 'folder' ? feedIds(folder.children) : [];
			}
			default:
				return feedIds(this.tree);
		}
	}

	private inScope(scope: RuleScope) {
		return new Set(this.feedsOf(scope.kind === 'all' ? { kind: 'all' } : scope));
	}

	unread(feedId: string) {
		const feed = this.feeds[feedId];
		return feed ? unreadCount(this.states[feedId], feed.lastSeq) : 0;
	}

	unreadIn(node: TreeNode): number {
		return node.kind === 'feed'
			? this.unread(node.id)
			: node.children.reduce((sum, child) => sum + this.unreadIn(child), 0);
	}

	totalUnread = $derived(feedIds(this.tree).reduce((sum, id) => sum + this.unread(id), 0));

	hiddenCount = $derived(
		Object.values(this.states).reduce((sum, state) => sum + state.hidden.size, 0)
	);

	isRead = (article: Article) => isRead(this.states[article.feedId], article.seq);
	isStarred = (article: Article) => isStarred(this.states[article.feedId], article.seq);
	isHidden = (article: Article) => isHidden(this.states[article.feedId], article.seq);

	/** The first enabled rule that hides the article, to say why it is hidden. */
	hidingRule(article: Article) {
		return (
			this.rules.find(
				(rule) =>
					rule.enabled &&
					rule.action === 'hide' &&
					this.inScope(rule.scope).has(article.feedId) &&
					ruleMatches(rule, article)
			) ?? null
		);
	}

	// The list in the main pane

	/** All articles of the stream that pass its filters, in reading order. */
	list = $derived.by(() => {
		const stream = this.stream;
		const query = this.query.trim().toLowerCase();
		const onlyUnread =
			stream.kind === 'unread' ||
			(this.unreadOnly && stream.kind !== 'starred' && stream.kind !== 'hidden');
		const found: DemoArticle[] = [];
		for (const feedId of this.feedsOf(stream)) {
			const state = this.states[feedId];
			const upto = this.shownUpto[feedId] ?? 0;
			for (const article of this.articles[feedId] ?? []) {
				if (article.seq > upto) continue;
				if (isHidden(state, article.seq) !== (stream.kind === 'hidden')) continue;
				if (stream.kind === 'starred' && !isStarred(state, article.seq)) continue;
				if (stream.kind === 'label' && !this.articleLabels[article.id]?.includes(stream.id))
					continue;
				if (onlyUnread && isRead(state, article.seq) && !this.kept.has(article.id)) continue;
				if (
					query &&
					!article.title.toLowerCase().includes(query) &&
					!article.teaser.toLowerCase().includes(query) &&
					!article.author.toLowerCase().includes(query)
				) {
					continue;
				}
				found.push(article);
			}
		}
		const direction = this.newestFirst ? -1 : 1;
		return found.sort((a, b) => direction * (a.publishedAt - b.publishedAt));
	});

	/** The part of the list that is on the page. */
	visible = $derived(this.list.slice(0, this.limit));

	hasMore = $derived(this.limit < this.list.length);

	/** Feeds with something unread, each with its two newest unread articles. */
	fresh: Fresh[] = $derived(
		feedIds(this.tree)
			.map((id) => {
				const unread = (this.articles[id] ?? []).filter(
					(article) => !this.isHidden(article) && !this.isRead(article)
				);
				return { feed: this.feeds[id], count: unread.length, top: unread.slice(-2).reverse() };
			})
			.filter((entry) => entry.count > 0)
	);

	latestStarred = $derived(
		Object.values(this.articles)
			.flat()
			.filter((article) => this.isStarred(article))
			.sort((a, b) => b.publishedAt - a.publishedAt)
			.slice(0, 5)
	);

	/** Articles that arrived since the list was drawn. */
	pending = $derived.by(() => {
		const kind = this.stream.kind;
		if (kind === 'hidden' || kind === 'starred' || kind === 'label') return 0;
		let count = 0;
		for (const feedId of this.feedsOf(this.stream)) {
			const state = this.states[feedId];
			const upto = this.shownUpto[feedId] ?? 0;
			for (const article of this.articles[feedId] ?? []) {
				if (article.seq > upto && !isHidden(state, article.seq)) count++;
			}
		}
		return count;
	});

	/** The article that is open in the list view. Closing it, or opening another, leaves it. */
	get open() {
		return this.opened;
	}

	set open(id: string | null) {
		const was = this.opened;
		this.opened = id;
		if (was !== null && was !== id) this.leave(was, id === null);
	}

	/**
	 * In the unread items, the reader left an article: read, it goes from the
	 * list. Where it was closed, the cursor keeps its place in the list.
	 */
	private leave(id: string | null, closed: boolean) {
		if (id === null || this.stream.kind !== 'unread' || !this.kept.has(id)) return;
		const at = this.list.findIndex((article) => article.id === id);
		const kept = new Set(this.kept);
		kept.delete(id);
		this.kept = kept;
		// The cursor stays where the article was: the next step opens the one
		// that took its place, a step back the one before.
		if (closed && this.cursor === id && at !== -1) this.hole = at;
	}

	show(stream: Stream) {
		this.kept = new Set();
		this.hole = null;
		this.stream = stream;
		this.cursor = null;
		this.open = null;
		this.query = '';
		this.refresh();
	}

	resume(view: Resumed) {
		// A feed, a folder or a label made here is gone after a reload.
		const there = this.title(view.stream) !== '';
		this.show(there ? view.stream : { kind: 'home' });
		if (!there) return;
		this.unreadOnly = view.unreadOnly;
		this.newestFirst = view.newestFirst;
		// Read, the open article stays among the unread items while it is open, as before.
		if (view.stream.kind === 'unread' && view.open) this.kept = new Set([view.open]);
		const list = this.list;
		const at = (id: string | null) => (id ? list.findIndex((article) => article.id === id) : -1);
		const furthest = Math.max(at(view.cursor), at(view.open), ...view.wanted.map(at));
		this.limit = Math.max(PAGE, Math.ceil((furthest + 1) / PAGE) * PAGE);
		if (at(view.cursor) !== -1) this.cursor = view.cursor;
		if (at(view.open) !== -1) this.open = view.open;
	}

	/** Brings in the articles that arrived since the list was drawn. */
	showNew() {
		this.shownUpto = Object.fromEntries(
			Object.values(this.feeds).map((feed) => [feed.id, feed.lastSeq])
		);
	}

	refresh() {
		this.kept = new Set();
		this.hole = null;
		this.pinned.clear();
		this.limit = PAGE;
		this.showNew();
	}

	showMore() {
		if (this.limit < this.list.length) this.limit += PAGE;
	}

	/** The article's earlier versions, oldest first. */
	versions(article: Article): Promise<ArticleVersion[]> {
		const mine = this.articles[article.feedId]?.find((a) => a.id === article.id);
		return Promise.resolve(mine?.versions ?? []);
	}

	/** The made-up text is all there is: nothing cleaned it, so it is both. */
	async articleSource(article: Article): Promise<ArticleSource | null> {
		const mine = this.articles[article.feedId]?.find((a) => a.id === article.id);
		return mine ? { cleaned: mine.html, original: mine.html } : null;
	}

	/** Made up from the article: the demo fetches nothing, so it arrived when it was published. */
	async articleInfo(article: Article): Promise<ArticleInfo | null> {
		const feed = this.feeds[article.feedId];
		const mine = this.articles[article.feedId]?.find((a) => a.id === article.id);
		if (!feed || !mine) return null;
		const at = (time: number) => new Date(time).toISOString();
		return {
			feed_id: Object.keys(this.feeds).indexOf(article.feedId) + 1,
			feed_title: feed.title,
			seq: mine.seq,
			title: mine.title,
			guid: mine.link || `${feed.siteUrl}/${mine.seq}`,
			url: mine.link || null,
			published_at: at(mine.publishedAt),
			first_fetched_at: at(mine.versions[0]?.fetchedAt ?? mine.publishedAt),
			updated_at: mine.updatedAt === null ? null : at(mine.updatedAt),
			updated_what: mine.changed ?? null,
			version: mine.versions.length + 1,
			versions_kept: mine.versions.length + 1,
			text_dropped: mine.textDropped ?? false
		};
	}

	// Reading

	private setState(feedId: string, state: FeedState) {
		if (state !== this.states[feedId]) this.states = { ...this.states, [feedId]: state };
	}

	setRead(article: Article, read: boolean) {
		const state = this.states[article.feedId];
		if (read) {
			if (!isRead(state, article.seq)) this.kept = new Set(this.kept).add(article.id);
			this.setState(article.feedId, markRead(state, article.seq));
		} else {
			this.pinned.add(article.id);
			this.setState(article.feedId, markUnread(state, article.seq));
		}
	}

	/** The article scrolled out at the top of the expanded view: read, unless it was set back by hand. */
	scrolledPast(article: Article) {
		if (!this.pinned.has(article.id)) this.setRead(article, true);
	}

	toggleStar(article: Article) {
		const state = this.states[article.feedId];
		this.setState(article.feedId, setStarred(state, article.seq, !isStarred(state, article.seq)));
	}

	/** Puts the cursor on an article; opening it marks it as read. */
	select(article: Article, open = true) {
		const left = this.cursor;
		this.hole = null;
		this.cursor = article.id;
		if (open) {
			this.open = article.id;
			this.setRead(article, true);
		}
		if (left !== article.id) this.leave(left, false);
	}

	toggleOpen(article: Article) {
		if (this.open === article.id) {
			this.cursor = article.id;
			this.open = null;
		} else {
			this.select(article);
		}
	}

	get current() {
		return this.cursor ? (this.list.find((article) => article.id === this.cursor) ?? null) : null;
	}

	/** Moves the cursor by one article, down the list for +1; returns where it landed. */
	step(by: 1 | -1, open = true) {
		const list = this.list;
		if (list.length === 0) return null;
		const at = list.findIndex((article) => article.id === this.cursor);
		// Without a cursor, either step goes to the first article; where the
		// cursor's article went from the unread items, from where it was.
		const next =
			at !== -1 ? at + by : this.hole === null ? 0 : by === 1 ? this.hole : this.hole - 1;
		const article = list[next];
		if (!article) return null;
		if (next >= this.limit) this.limit = next + PAGE;
		this.select(article, open);
		if (!open) this.open = null;
		this.moved++;
		return article;
	}

	/** Marks the stream's articles on the page as read; with `olderThan`, only those older than that many milliseconds. */
	markAllRead(olderThan = 0) {
		const before = this.now() - olderThan;
		const states = { ...this.states };
		for (const feedId of this.feedsOf(this.stream)) {
			const shown = this.shownUpto[feedId] ?? 0;
			// Articles are numbered as they arrive, so the old ones are the low numbers.
			const upto = (this.articles[feedId] ?? []).reduce(
				(max, article) =>
					article.seq <= shown && article.publishedAt <= before ? Math.max(max, article.seq) : max,
				0
			);
			states[feedId] = markAllRead(states[feedId], upto);
		}
		this.states = states;
	}

	// The tree of folders

	canMove = (id: string, targetId: string, position: DropPosition) =>
		canMove(this.tree, id, targetId, position);

	move(id: string, targetId: string, position: DropPosition) {
		this.tree = moveNode(this.tree, id, targetId, position);
		if (position === 'inside') this.setClosed(targetId, false);
		this.applyRules();
	}

	/** Moves a node one step with the keyboard; false when there is nowhere to go. */
	nudge(id: string, direction: NudgeDirection) {
		const step = nudge(this.tree, id, direction);
		if (!step || !this.canMove(id, step.targetId, step.position)) return false;
		this.move(id, step.targetId, step.position);
		return true;
	}

	isClosed = (folderId: string) => this.closed.has(folderId);

	setClosed(folderId: string, closed: boolean) {
		const next = new Set(this.closed);
		if (closed) next.add(folderId);
		else next.delete(folderId);
		this.closed = next;
	}

	addFolder(title: string) {
		const id = `folder-new-${++this.folderCount}`;
		this.tree = addFolder(this.tree, id, title);
		return id;
	}

	renameFolder(id: string, title: string) {
		this.tree = renameFolder(this.tree, id, title);
	}

	canGroup = (id: string, targetId: string) => canGroup(this.tree, id, targetId);

	group(id: string, targetId: string, title: string) {
		if (!this.canGroup(id, targetId)) return;
		this.tree = groupFeeds(this.tree, id, targetId, `folder-new-${++this.folderCount}`, title);
		this.applyRules();
	}

	removeFolder(id: string) {
		this.tree = removeFolder(this.tree, id);
		if (this.stream.kind === 'folder' && this.stream.id === id) this.show({ kind: 'all' });
		this.applyRules();
	}

	/**
	 * The demo cannot fetch, so whatever looks like an address is taken as a feed,
	 * named after its host; one on the host of the made-up website is that website.
	 */
	async findFeeds(address: string): Promise<Found> {
		const typed = webAddress(address);
		if (!typed) return { problem: 'refused', reason: 'address' };
		const page = typed.hostname === WEBSITE.hostname;
		const url = page ? WEBSITE : typed;
		const known = this.addresses.get(url.href);
		const feedId = known && this.feeds[known] ? known : null;
		return { feeds: [{ url: url.href, title: url.hostname, feedId, page }], movedTo: null };
	}

	/** Adds a feed for an address; it starts empty and stays so. */
	async subscribe(address: string, folderId: string | null = null): Promise<Subscribed> {
		const url = webAddress(address);
		if (!url) return { problem: 'refused', reason: 'address' };
		const known = this.addresses.get(url.href);
		if (known && this.feeds[known]) {
			this.show({ kind: 'feed', id: known });
			return { feedId: known, known: true };
		}
		const id = `feed-new-${++this.feedCount}`;
		const feed: Feed = {
			id,
			title: url.hostname,
			siteUrl: url.origin,
			lastSeq: 0,
			error: null
		};
		this.addresses.set(url.href, id);
		this.feeds = { ...this.feeds, [id]: feed };
		this.articles = { ...this.articles, [id]: [] };
		this.states = { ...this.states, [id]: emptyState() };
		const folder = folderId !== null && findNode(this.tree, folderId)?.kind === 'folder';
		this.tree = addFeed(this.tree, id, folder ? folderId : null);
		if (folder && folderId !== null) this.setClosed(folderId, false);
		this.show({ kind: 'feed', id });
		return { feedId: id, known: false };
	}

	renameFeed(id: string, title: string) {
		const feed = this.feeds[id];
		if (!feed) return;
		if (!this.ownTitles.has(id)) this.ownTitles.set(id, feed.title);
		const name = title.trim() || this.ownTitles.get(id) || feed.title;
		this.feeds = { ...this.feeds, [id]: { ...feed, title: name } };
	}

	/** The feed, its articles and what was read there go. */
	unsubscribe(id: string) {
		if (!this.feeds[id]) return;
		const { [id]: _feed, ...feeds } = this.feeds;
		const { [id]: _articles, ...articles } = this.articles;
		const { [id]: _state, ...states } = this.states;
		this.feeds = feeds;
		this.articles = articles;
		this.states = states;
		this.tree = removeFeed(this.tree, id);
		for (const [address, feedId] of this.addresses) {
			if (feedId === id) this.addresses.delete(address);
		}
		if (this.stream.kind === 'feed' && this.stream.id === id) this.show({ kind: 'all' });
	}

	/** Made up: the demo fetches nothing. It plays an admin, as for the status. */
	async feedInfo(id: string): Promise<FeedInfo | null> {
		const feed = this.feeds[id];
		if (!feed) return null;
		const every = Math.max(30 * 60, this.minIntervals.get(id) ?? 0);
		const fetched = this.now() - 12 * 60_000;
		const at = (time: number) => new Date(time).toISOString();
		const address = [...this.addresses].find(([, feedId]) => feedId === id)?.[0];
		return {
			id: Object.keys(this.feeds).indexOf(id) + 1,
			title: this.ownTitles.get(id) ?? feed.title,
			feed_url: address ?? `${feed.siteUrl}/feed.xml`,
			site_url: feed.siteUrl,
			fetch_agent: this.asBrowser.has(id) ? 'browser' : 'rueder',
			fetch_interval_s: every,
			min_interval_s: this.minIntervals.get(id) ?? null,
			fetched_at: at(fetched),
			last_success_at: at(feed.error ? fetched - 3 * 24 * 3600_000 : fetched),
			last_error_at: feed.error ? at(fetched) : null,
			// As the server keeps it, in its own words.
			error: feed.error && `the site answers with ${feed.error.status}`,
			next_fetch_at: at(fetched + every * 1000),
			last_seq: feed.lastSeq,
			held_back: null,
			held_back_at: null,
			blocked: feed.blocked ?? false
		};
	}

	async setFetchAgent(id: string, agent: FetchAgent) {
		if (!this.feeds[id]) return false;
		if (agent === 'browser') this.asBrowser.add(id);
		else this.asBrowser.delete(id);
		return true;
	}

	async setMinInterval(id: string, seconds: number | null) {
		if (!this.feeds[id]) return false;
		if (seconds === null) this.minIntervals.delete(id);
		else this.minIntervals.set(id, seconds);
		return true;
	}

	/** The demo has no OPML; `can.opml` keeps the page from asking. */
	async importOpml(): Promise<Imported> {
		return { problem: 'unreachable' };
	}

	async exportOpml() {
		return null;
	}

	/** Nor can the demo move; `can.move` keeps the page from asking. */
	async exportAccount() {
		return null;
	}

	async importAccount(): Promise<Moved> {
		return { problem: 'unreachable' };
	}

	setReportsConsent() {}

	noteError() {}

	/** A made-up status, so the page can be seen without a server. */
	async status(): Promise<ServerStatus | null> {
		return demoStatus(Date.now());
	}

	// Labels

	labelsOf(article: Article) {
		const on = new Set(this.articleLabels[article.id] ?? []);
		return this.labels.filter((label) => on.has(label.id)).map((label) => label.id);
	}

	/** How many articles carry each label, as its list shows them. */
	private labelCounts = $derived.by(() => {
		const counts: Record<string, number> = {};
		for (const [feedId, articles] of Object.entries(this.articles)) {
			const upto = this.shownUpto[feedId] ?? 0;
			for (const article of articles) {
				if (article.seq > upto || isHidden(this.states[feedId], article.seq)) continue;
				for (const id of this.articleLabels[article.id] ?? []) counts[id] = (counts[id] ?? 0) + 1;
			}
		}
		return counts;
	});

	labelCount(id: string) {
		return this.labelCounts[id] ?? 0;
	}

	setLabel(article: Article, labelId: string, on: boolean) {
		if (!this.labels.some((label) => label.id === labelId)) return;
		const before = this.articleLabels[article.id] ?? [];
		if (before.includes(labelId) === on) return;
		const after = on ? [...before, labelId] : before.filter((id) => id !== labelId);
		this.articleLabels = { ...this.articleLabels, [article.id]: after };
	}

	addLabel(title: string, color: string, article?: Article) {
		const id = `label-new-${++this.labelsMade}`;
		this.labels = [...this.labels, { id, title, color }];
		if (article) this.setLabel(article, id, true);
	}

	changeLabel(id: string, change: { title?: string; color?: string }) {
		this.labels = this.labels.map((label) => (label.id === id ? { ...label, ...change } : label));
	}

	removeLabel(id: string) {
		this.labels = this.labels.filter((label) => label.id !== id);
		const labels: Record<string, string[]> = {};
		for (const [article, ids] of Object.entries(this.articleLabels)) {
			labels[article] = ids.filter((labelId) => labelId !== id);
		}
		this.articleLabels = labels;
		if (this.stream.kind === 'label' && this.stream.id === id) this.show({ kind: 'all' });
	}

	// Filter rules

	/** Works out again which articles the rules hide, and marks what they mark as read. */
	private applyRules(only?: Article) {
		const rules = this.rules
			.filter((rule) => rule.enabled)
			.map((rule) => ({ rule, feeds: this.inScope(rule.scope) }));
		const states = { ...this.states };
		for (const feedId of only ? [only.feedId] : Object.keys(this.feeds)) {
			const mine = rules.filter(({ feeds }) => feeds.has(feedId));
			let state = states[feedId];
			const hidden = only ? new Set(state.hidden) : new Set<number>();
			for (const article of only ? [only] : (this.articles[feedId] ?? [])) {
				for (const { rule } of mine) {
					if (!ruleMatches(rule, article)) continue;
					if (rule.action === 'hide') hidden.add(article.seq);
					else state = markRead(state, article.seq);
				}
			}
			states[feedId] = setHidden(state, hidden);
		}
		this.states = states;
	}

	hitsOf = (rule: FilterRule) => this.countMatches(rule);
	/** Nothing to ask for: the articles are all here. */
	countHits() {}

	/** How many of the articles in its scope a rule finds, whether it is on or not. */
	countMatches(rule: FilterRule) {
		let count = 0;
		for (const feedId of this.inScope(rule.scope)) {
			for (const article of this.articles[feedId] ?? []) {
				if (ruleMatches(rule, article)) count++;
			}
		}
		return count;
	}

	/** How many articles there are in a rule's scope. */
	countIn(scope: RuleScope) {
		let count = 0;
		for (const feedId of this.inScope(scope)) count += (this.articles[feedId] ?? []).length;
		return count;
	}

	/** What a rule would catch among all the articles in its scope. */
	preview(rule: FilterRule): RulePreview {
		if (compile(rule) === null) return 'invalid';
		return { matches: this.countMatches(rule), of: this.countIn(rule.scope) };
	}

	saveRule(rule: FilterRule) {
		this.rules = this.rules.some((r) => r.id === rule.id)
			? this.rules.map((r) => (r.id === rule.id ? rule : r))
			: [...this.rules, rule];
		this.applyRules();
	}

	deleteRule(id: string) {
		this.rules = this.rules.filter((rule) => rule.id !== id);
		this.applyRules();
	}

	newRuleId = () => `rule-${this.now()}-${Math.floor(this.rng() * 1000)}`;

	// Made-up live updates

	/** A new article arrives in `feedId`, or in a feed picked by how often it posts. */
	arrive(feedId = this.pickFeed()) {
		const feed = this.feeds[feedId];
		if (!feed || !(feedId in this.data.pace)) return null;
		const seq = feed.lastSeq + 1;
		const article = this.data.nextArticle(feedId, seq, this.now());
		this.articles = { ...this.articles, [feedId]: [...this.articles[feedId], article] };
		this.feeds = { ...this.feeds, [feedId]: { ...feed, lastSeq: seq } };
		this.applyRules(article);
		return article;
	}

	private pickFeed() {
		const pace = Object.entries(this.data.pace).filter(([id]) => this.feeds[id]);
		let at = this.rng() * pace.reduce((sum, [, perDay]) => sum + perDay, 0);
		for (const [id, perDay] of pace) {
			at -= perDay;
			if (at <= 0) return id;
		}
		return pace[0][0];
	}

	/** An article changes at its source: the text so far becomes an earlier version. */
	revise(article: Article, note: string) {
		// Every article of this reader has its text and its versions with it.
		const before = article as DemoArticle;
		const revised: DemoArticle = {
			...before,
			changes: before.versions.length + 1,
			changed: 'text',
			versions: [
				...before.versions,
				{
					rev: before.versions.length + 1,
					fetchedAt: before.updatedAt ?? before.publishedAt,
					title: before.title,
					html: before.html
				}
			],
			html: `${before.html}<p>${note}</p>`,
			updatedAt: this.now()
		};
		this.articles = {
			...this.articles,
			[article.feedId]: this.articles[article.feedId].map((a) =>
				a.id === article.id ? revised : a
			)
		};
		return revised;
	}

	start() {
		return this.startLive();
	}

	/** Lets articles arrive every few seconds while `live` is on; returns how to stop. */
	startLive(every = 9000) {
		const timer = setInterval(() => {
			if (!this.live) return;
			const count = this.rng() < 0.3 ? 2 : 1;
			for (let i = 0; i < count; i++) this.arrive();
		}, every);
		return () => clearInterval(timer);
	}

	title(stream: Stream = this.stream) {
		if (stream.kind === 'feed') return this.feeds[stream.id]?.title ?? '';
		if (stream.kind === 'label') {
			return this.labels.find((label) => label.id === stream.id)?.title ?? '';
		}
		if (stream.kind === 'folder') {
			const folder = findNode(this.tree, stream.id);
			return folder?.kind === 'folder' ? folder.title : '';
		}
		return null;
	}
}
