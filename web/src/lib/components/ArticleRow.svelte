<script lang="ts">
	// One line of the list view: star, feed, title with the first words of the text,
	// time. Unread is bold on paper, read is quiet on gray, as in Google Reader.
	// Stacked, for the narrow list beside the article in the view of three panes,
	// it puts feed (or author) and time over the title and the first words under
	// it, and a click opens the article in its pane instead of under the row. An
	// article of a single feed without an author has nothing to put over the
	// title, so its time goes beside the title instead of on a line of its own.
	// On a phone a line of the list view takes two: the title on up to two lines,
	// and under it the feed, the hints and the time.
	import type { Reader } from '#lib/reader.ts';
	import { formatFull, formatWhen } from '#lib/format.ts';
	import { m } from '#lib/i18n/index.ts';
	import { labelPaint, type Article } from '#lib/model.ts';
	import { ruleText } from '#lib/rule-text.ts';
	import { settings } from '#lib/settings.svelte.ts';
	import Icon from './Icon.svelte';
	import Marked from './Marked.svelte';

	let {
		reader,
		article,
		now,
		showFeed,
		stacked = false
	}: {
		reader: Reader;
		article: Article;
		now: number;
		showFeed: boolean;
		stacked?: boolean;
	} = $props();

	const read = $derived(reader.isRead(article));
	const starred = $derived(reader.isStarred(article));
	const labels = $derived(
		reader.labels.filter((label) => reader.labelsOf(article).includes(label.id))
	);
	const feed = $derived(reader.feeds[article.feedId]);
	const opened = $derived(reader.open === article.id);
	const byline = $derived((showFeed ? feed?.title : article.author)?.trim());
	/** In the list of what the filters hid, the rule that hid this one. */
	const rule = $derived(
		reader.stream.kind === 'hidden' ? reader.filters.hidingRule(article) : null
	);
</script>

{#snippet star()}
	<button
		type="button"
		class={['plain size-8 shrink-0', starred && 'text-star hover:text-star']}
		aria-pressed={starred}
		aria-label={starred ? m.list.unstar : m.list.star}
		title={starred ? m.list.unstar : m.list.star}
		onclick={() => reader.toggleStar(article)}
	>
		<Icon name="star" filled={starred} />
	</button>
{/snippet}

{#snippet dots(order = false)}
	{#each labels as label (label.id)}
		<span
			class={[
				'size-2 shrink-0 self-center rounded-full',
				labelPaint(label.color),
				order && 'max-sm:order-3'
			]}
			title={label.title}
			aria-label={m.labels.set(label.title)}
			role="img"
		></span>
	{/each}
	{#if rule}
		{@const said = m.list.hiddenBy(ruleText(rule))}
		<span
			class={['shrink-0 self-center text-soft', order && 'max-sm:order-3']}
			title={said}
			aria-label={said}
			role="img"
		>
			<Icon name="hidden" class="size-3.5" />
		</span>
	{/if}
	{#if article.changes > 0}
		{@const said =
			article.changed === 'title'
				? m.list.updatedHeadlineTitle(article.changes)
				: m.list.updatedTitle(article.changes)}
		<span
			class={['shrink-0 self-center text-soft', order && 'max-sm:order-3']}
			title={said}
			aria-label={said}
			role="img"
		>
			<Icon name="versions" class="size-3.5" />
		</span>
	{/if}
{/snippet}

{#snippet when(right = false)}
	<time
		class={[
			'min-w-[6ch] shrink-0 text-end text-xs text-soft tabular-nums',
			right && 'max-sm:order-3 max-sm:ms-auto'
		]}
		datetime={new Date(article.publishedAt).toISOString()}
		title={formatFull(article.publishedAt)}
	>
		{formatWhen(article.publishedAt, now)}
	</time>
{/snippet}

{#if stacked}
	<div
		class={[
			'flex items-start border-s-3 pe-3',
			reader.cursor === article.id ? 'border-s-accent-line' : 'border-s-transparent',
			opened ? 'bg-chosen' : read ? 'bg-panel' : 'bg-paper'
		]}
	>
		{@render star()}
		<button
			type="button"
			class="min-w-0 flex-1 cursor-pointer py-(--row-pad) text-start text-sm"
			aria-current={opened ? 'true' : undefined}
			onclick={() => reader.select(article)}
		>
			{#if byline}
				<span class="flex items-baseline gap-2">
					<span class={['min-w-0 flex-1 truncate text-xs', read ? 'text-soft' : 'text-ink']}>
						{byline}
					</span>
					{@render dots()}
					{@render when()}
				</span>
				<span class={['mt-0.5 line-clamp-2', read ? 'text-soft' : 'font-semibold text-ink']}>
					<Marked text={article.title} query={reader.query} />
				</span>
			{:else}
				<span class="flex items-baseline gap-2">
					<span
						class={['line-clamp-2 min-w-0 flex-1', read ? 'text-soft' : 'font-semibold text-ink']}
					>
						<Marked text={article.title} query={reader.query} />
					</span>
					{@render dots()}
					{@render when()}
				</span>
			{/if}
			{#if settings.teasers && article.teaser}
				<span class="mt-0.5 line-clamp-2 text-xs text-soft" dir="auto">{article.teaser}</span>
			{/if}
		</button>
	</div>
{:else}
	<div
		class={[
			'flex items-center border-s-3 pe-3',
			reader.cursor === article.id ? 'border-s-accent-line' : 'border-s-transparent',
			read ? 'bg-panel' : 'bg-paper'
		]}
	>
		{@render star()}
		<button
			type="button"
			class="flex min-w-0 flex-1 cursor-pointer items-baseline gap-3 py-(--row-pad) text-start text-sm max-sm:flex-wrap max-sm:gap-x-2 max-sm:gap-y-0.5"
			aria-expanded={reader.open === article.id}
			onclick={() => reader.toggleOpen(article)}
		>
			{#if showFeed}
				<span
					class={[
						'w-40 shrink-0 truncate max-sm:order-2 max-sm:w-auto max-sm:min-w-0 max-sm:shrink max-sm:text-xs sm:max-md:hidden',
						read ? 'text-soft' : 'text-ink'
					]}
				>
					{feed?.title}
				</span>
			{/if}
			<!-- Title and first words run together in the title's direction, so that a
			     line in another script than the page's reads in order and is cut at its end. -->
			<span
				class="min-w-0 flex-1 truncate max-sm:order-1 max-sm:line-clamp-2 max-sm:basis-full max-sm:whitespace-normal"
				dir="auto"
			>
				<span class={read ? 'text-soft' : 'font-semibold text-ink'}
					><Marked text={article.title} query={reader.query} /></span
				>
				{#if settings.teasers}
					<span class="text-soft"> – <bdi>{article.teaser}</bdi></span>
				{/if}
			</span>
			{@render dots(true)}
			{@render when(true)}
		</button>
	</div>
{/if}
