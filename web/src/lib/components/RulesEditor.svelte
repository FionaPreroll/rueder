<script lang="ts">
	// The filter rules of the account: a list to switch them on and off, grouped by
	// where they apply, and a form to add or change one, which says how many articles
	// the rule would catch right now. The form comes into sight as it opens, and back
	// closes it (`#lib/layers.ts`). Opened with a rule from an article, it starts with
	// that rule in the form.
	import { onMount, tick } from 'svelte';
	import type { Reader, RuleBook, RulePreview } from '#lib/reader.ts';
	import {
		builder,
		MAX_PATTERN_LENGTH,
		tidy,
		wanting,
		type FilterRule,
		type NewRule,
		type RuleScope
	} from '#lib/filters.ts';
	import { m } from '#lib/i18n/index.ts';
	import { backCloses } from '#lib/layers.ts';
	import type { TreeNode } from '#lib/model.ts';
	import { ruleText, scopeText } from '#lib/rule-text.ts';
	import Icon from './Icon.svelte';

	let {
		reader,
		book,
		start = null
	}: { reader: Reader; book: RuleBook; start?: NewRule | null } = $props();

	const fields = ['any', 'title', 'content', 'author', 'tag'] as const;
	const matches = ['contains', 'word', 'starts', 'ends', 'regex', 'all'] as const;
	const actions = ['hide', 'read'] as const;

	// A reader with a server has to ask what the saved rules find.
	onMount(() => {
		book.countHits();
		if (start) void edit({ ...start, id: book.newRuleId(), scope: { ...start.scope } });
	});

	/** The rule in the form, or null while the form is closed. */
	let draft = $state<FilterRule | null>(null);
	let form: HTMLFormElement | undefined = $state();
	/** Whether the form changes a saved rule rather than adding one. */
	const changing = $derived(draft !== null && book.rules.some((rule) => rule.id === draft?.id));

	/** Opens the form; below the list it may lie out of sight, on a phone above all. */
	async function edit(rule: FilterRule) {
		draft = rule;
		await tick();
		form?.scrollIntoView({ block: 'nearest' });
	}

	/** The folders and feeds as options, indented by their depth: "folder:id" or "feed:id". */
	const scopes = $derived.by(() => {
		const options: { value: string; label: string }[] = [{ value: 'all', label: m.rules.scopeAll }];
		const walk = (nodes: readonly TreeNode[], depth: number) => {
			for (const node of nodes) {
				const title = node.kind === 'folder' ? node.title : (reader.feeds[node.id]?.title ?? '');
				options.push({
					value: `${node.kind}:${node.id}`,
					label: `${'  '.repeat(depth)}${node.kind === 'folder' ? '▸ ' : ''}${title}`
				});
				if (node.kind === 'folder') walk(node.children, depth + 1);
			}
		};
		walk(reader.tree, 0);
		return options;
	});

	const scopeValue = (scope: RuleScope) =>
		scope.kind === 'all' ? 'all' : `${scope.kind}:${scope.id}`;

	/** The rules by where they apply: all feeds first, then folders and feeds as in the tree. */
	const groups = $derived.by(() => {
		const order = new Map(scopes.map((scope, at) => [scope.value, at]));
		const grouped = new Map<string, FilterRule[]>();
		for (const rule of book.rules) {
			const key = scopeValue(rule.scope);
			grouped.set(key, [...(grouped.get(key) ?? []), rule]);
		}
		const place = (key: string) => order.get(key) ?? order.size;
		return [...grouped]
			.sort(([a], [b]) => place(a) - place(b))
			.map(([key, rules]) => ({ key, scope: rules[0].scope, rules }));
	});

	function setScope(value: string) {
		if (!draft) return;
		const [kind, id] = value.split(':');
		draft.scope = kind === 'folder' || kind === 'feed' ? { kind, id } : { kind: 'all' };
	}

	/** What the rule in the form would catch; null while that is being asked. */
	let preview = $state<RulePreview | null>(null);

	// Every change to the rule in the form is tried at once. A reader with a server
	// answers later, and an answer to what the form no longer says is dropped.
	$effect(() => {
		if (!draft || wanting(draft)) {
			preview = null;
			return;
		}
		const answer = book.preview({ ...draft, scope: { ...draft.scope } });
		if (!(answer instanceof Promise)) {
			preview = answer;
			return;
		}
		preview = null;
		let late = false;
		void answer.then((answered) => {
			if (!late) preview = answered;
		});
		return () => {
			late = true;
		};
	});

	const found = $derived(typeof preview === 'object' ? preview : null);
	const valid = $derived(draft !== null && !wanting(draft) && found !== null);
	/** A rule for all articles looks at nothing in them. */
	const everything = $derived(draft?.match === 'all');

	const add = () =>
		edit({
			id: book.newRuleId(),
			enabled: true,
			scope: { kind: 'all' },
			field: 'title',
			match: 'contains',
			pattern: '',
			action: 'hide'
		});

	function save(event: SubmitEvent) {
		event.preventDefault();
		if (!draft || !valid) return;
		book.saveRule(tidy({ ...draft, scope: { ...draft.scope } }));
		draft = null;
	}
</script>

<p class="text-sm text-soft">{m.rules.intro}</p>

{#each groups as group (group.key)}
	<h3 class="mt-4 text-sm font-semibold">{scopeText(reader, group.scope)}</h3>
	<ul class="mt-1 divide-y divide-line rounded-md border border-line">
		{#each group.rules as rule (rule.id)}
			{@const hits = book.hitsOf(rule)}
			<!-- On a phone the rule has the line to itself and wraps; what is done with it stands below. -->
			<li class="flex flex-wrap items-center gap-x-3 px-3 py-2 text-sm">
				<label class="flex cursor-pointer items-center gap-1.5" title={m.rules.on}>
					<input
						type="checkbox"
						class="rounded text-accent"
						checked={rule.enabled}
						onchange={(event) => book.saveRule({ ...rule, enabled: event.currentTarget.checked })}
					/>
					<span class="sr-only">{m.rules.on}: {ruleText(rule)}</span>
				</label>
				<div
					class={[
						'min-w-0 flex-1 basis-[calc(100%-4.5rem)] sm:basis-0',
						!rule.enabled && 'text-soft'
					]}
				>
					<p class="wrap-anywhere sm:truncate">{ruleText(rule)}</p>
					{#if hits !== null}<p class="text-xs text-soft">{m.rules.hits(hits)}</p>{/if}
				</div>
				<div class="ms-auto flex items-center gap-3">
					<button
						type="button"
						class="plain px-2 py-1"
						onclick={() => edit({ ...rule, scope: { ...rule.scope } })}
					>
						{m.common.edit}
					</button>
					<button
						type="button"
						class="plain size-7"
						aria-label="{m.common.delete}: {ruleText(rule)}"
						title={m.common.delete}
						onclick={() => book.deleteRule(rule.id)}
					>
						<Icon name="close" />
					</button>
				</div>
			</li>
		{/each}
	</ul>
{:else}
	<p class="mt-3 rounded-md border border-line px-3 py-2 text-sm text-soft">{m.rules.none}</p>
{/each}

{#if draft}
	<form
		bind:this={form}
		class="mt-4 scroll-m-4 rounded-md border border-line bg-panel p-3"
		onsubmit={save}
		{@attach () => backCloses(() => (draft = null))}
	>
		<h3 class="text-sm font-semibold">{changing ? m.rules.change : m.rules.new}</h3>
		<div class="mt-2 grid gap-3 text-sm sm:grid-cols-2">
			<label class="block">
				<span class="font-medium">{m.rules.scope}</span>
				<select
					class="mt-1 block w-full rounded py-1 text-sm"
					value={scopeValue(draft.scope)}
					onchange={(event) => setScope(event.currentTarget.value)}
				>
					{#each scopes as scope (scope.value)}
						<option value={scope.value}>{scope.label}</option>
					{/each}
				</select>
			</label>
			<label class="block">
				<span class="font-medium">{m.rules.field}</span>
				<select
					class="mt-1 block w-full rounded py-1 text-sm disabled:opacity-50"
					disabled={everything}
					bind:value={draft.field}
				>
					{#each fields as field (field)}
						<option value={field}>{m.rules.fields[field]}</option>
					{/each}
				</select>
			</label>
			<label class="block">
				<span class="font-medium">{m.rules.match}</span>
				<select class="mt-1 block w-full rounded py-1 text-sm" bind:value={draft.match}>
					{#each matches as match (match)}
						<option value={match}>{m.rules.matches[match]}</option>
					{/each}
				</select>
			</label>
			<div>
				<label class="block">
					<span class="font-medium">{m.rules.pattern}</span>
					<input
						class="mt-1 block w-full rounded py-1 text-sm disabled:opacity-50"
						maxlength={MAX_PATTERN_LENGTH}
						disabled={everything}
						bind:value={draft.pattern}
					/>
				</label>
				{#if draft.match === 'regex'}
					<p class="mt-1 text-xs text-soft">
						{m.rules.regexTip}
						<a
							class="reach underline"
							href={builder(draft.pattern)}
							target="_blank"
							rel="noopener noreferrer">{m.rules.regexBuilder}</a
						>
					</p>
				{/if}
			</div>
			<label class="block sm:col-span-2">
				<span class="font-medium">{m.rules.action}</span>
				<select class="mt-1 block w-full rounded py-1 text-sm" bind:value={draft.action}>
					{#each actions as action (action)}
						<option value={action}>{m.rules.actions[action]}</option>
					{/each}
				</select>
			</label>
		</div>
		<p class="mt-3 text-sm" role="status">
			{#if wanting(draft)}
				<span class="text-soft">{m.rules.empty}</span>
			{:else if found}
				{m.rules.preview(found.matches, found.of)}
			{:else if preview === 'invalid'}
				<span class="text-warn">{m.rules.invalid}</span>
			{:else if preview === 'unreachable'}
				<span class="text-warn">{m.notice.unreachable}</span>
			{:else}
				<span class="text-soft">{m.rules.checking}</span>
			{/if}
		</p>
		<div class="mt-3 flex gap-2">
			<button type="submit" class="primary" disabled={!valid}>
				{m.common.save}
			</button>
			<button type="button" class="tool" onclick={() => (draft = null)}>{m.common.cancel}</button>
		</div>
	</form>
{:else}
	<button type="button" class="tool mt-3" onclick={add}>
		<Icon name="plus" />
		{m.rules.add}
	</button>
{/if}
