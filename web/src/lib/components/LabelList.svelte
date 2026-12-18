<script lang="ts">
	// The labels in the sidebar: each a list of its articles, with how many there
	// are, read or not, as a quiet count, since what one labels is mostly read. A
	// menu renames a label, gives it one of the colors offered or any other, or
	// deletes it, and a field makes a new one.
	import { m } from '#lib/i18n/index.ts';
	import { formatNumber } from '#lib/i18n/intl.ts';
	import { labelColors, nextLabelColor, sameStream, type Label } from '#lib/model.ts';
	import type { Reader } from '#lib/reader.ts';
	import Badge from './Badge.svelte';
	import Counter from './Counter.svelte';
	import Dialog from './Dialog.svelte';
	import Icon from './Icon.svelte';
	import LabelDot from './LabelDot.svelte';
	import Menu from './Menu.svelte';

	let { reader, onpick }: { reader: Reader; onpick?: () => void } = $props();

	/**
	 * The name this section goes by where the sidebar keeps what is folded away,
	 * next to the ids of the folders; no folder is called this.
	 */
	const SECTION = 'labels';
	const closed = $derived(reader.isClosed(SECTION));

	let naming = $state(false);
	let name = $state('');
	/** The label being renamed. */
	let renaming = $state<string | null>(null);
	let newTitle = $state('');
	/** The label that is deleted once that is confirmed, as it goes from all its articles. */
	let removing = $state<Label | null>(null);
	/** The label that gets a color of the reader's own, and that color. */
	let recoloring = $state<Label | null>(null);
	let picked = $state('');

	function create(event: SubmitEvent) {
		event.preventDefault();
		const title = name.trim();
		if (title) reader.addLabel(title, nextLabelColor(reader.labels.length));
		naming = false;
		name = '';
	}

	function rename(event: SubmitEvent, label: Label) {
		event.preventDefault();
		const title = newTitle.trim();
		if (title && title !== label.title) reader.changeLabel(label.id, { title });
		renaming = null;
	}

	function recolor(event: SubmitEvent, label: Label) {
		event.preventDefault();
		reader.changeLabel(label.id, { color: picked });
		recoloring = null;
	}

	function pick(label: Label) {
		reader.show({ kind: 'label', id: label.id });
		onpick?.();
	}

	const focus = (field: HTMLInputElement) => {
		field.focus();
		field.select();
	};
</script>

<div class="mt-4 flex items-center pe-3 pb-1">
	<h2 class="min-w-0 flex-1">
		<button
			type="button"
			class="flex w-full cursor-pointer items-center gap-1 py-0.5 ps-1.5 text-start text-xs font-semibold tracking-wide text-soft uppercase hover:text-ink"
			aria-expanded={!closed}
			aria-label={closed ? m.labels.show : m.labels.hide}
			title={closed ? m.labels.show : m.labels.hide}
			onclick={() => reader.setClosed(SECTION, !closed)}
		>
			<Icon name={closed ? 'right' : 'down'} class="size-3.5" />
			{m.labels.title}
			{#if closed && reader.labels.length > 0}
				<span class="font-normal normal-case">({formatNumber(reader.labels.length)})</span>
			{/if}
		</button>
	</h2>
	<button
		type="button"
		class="plain ms-auto size-6"
		aria-label={m.labels.add}
		title={m.labels.add}
		onclick={() => {
			reader.setClosed(SECTION, false);
			naming = true;
		}}
	>
		<Icon name="plus" />
	</button>
</div>

{#if !closed}
	{#if naming}
		<form class="px-3 pb-1" onsubmit={create}>
			<input
				class="w-full rounded px-2 py-1 text-sm"
				placeholder={m.labels.name}
				aria-label={m.labels.name}
				bind:value={name}
				use:focus
				onblur={() => (naming = false)}
				onkeydown={(event) => event.key === 'Escape' && (naming = false)}
			/>
		</form>
	{/if}

	{#if reader.labels.length === 0 && !naming}
		<p class="px-3 text-xs text-soft">{m.labels.none}</p>
	{/if}

	<ul>
		{#each reader.labels as label (label.id)}
			{@const chosen = sameStream(reader.stream, { kind: 'label', id: label.id })}
			{@const count = reader.labelCount(label.id)}
			<li class={['group flex items-center gap-0.5 pe-1', chosen ? 'bg-chosen' : 'hover:bg-hover']}>
				{#if renaming === label.id}
					<form class="min-w-0 flex-1 px-3 py-0.5" onsubmit={(event) => rename(event, label)}>
						<input
							class="w-full rounded px-1.5 py-0.5 text-sm"
							aria-label={m.labels.name}
							bind:value={newTitle}
							use:focus
							onblur={() => (renaming = null)}
							onkeydown={(event) => event.key === 'Escape' && (renaming = null)}
						/>
					</form>
				{:else}
					<button
						type="button"
						class="flex min-w-0 flex-1 cursor-pointer items-center gap-2 py-1 ps-3 text-start text-sm"
						aria-current={chosen ? 'page' : undefined}
						onclick={() => pick(label)}
					>
						<LabelDot color={label.color} class="size-2.5" />
						<span class="truncate">{label.title}</span>
						<span class="ms-auto ps-1">
							<Counter {count} quiet title={m.articles(count)} />
						</span>
					</button>
					<div
						class="opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100"
					>
						<Menu class="plain size-6" align="end" label={m.labels.actions(label.title)}>
							{#snippet button()}
								<Icon name="more" />
							{/snippet}
							<button
								type="button"
								role="menuitem"
								class="menu-item"
								onclick={() => {
									newTitle = label.title;
									renaming = label.id;
								}}
							>
								{m.labels.rename}
							</button>
							{@const current = label.color.toLowerCase()}
							{@const offered = labelColors.some((color) => color === current)}
							<div
								class="grid grid-cols-[repeat(9,1.25rem)] gap-1.5 px-3 py-1.5 pointer-coarse:grid-cols-[repeat(5,2.75rem)]"
								role="group"
								aria-label={m.labels.color}
							>
								{#each labelColors as color, index (color)}
									<button
										type="button"
										role="menuitemradio"
										aria-checked={current === color}
										aria-label={m.labels.colors[index]}
										title={m.labels.colors[index]}
										class={[
											'flex size-5 cursor-pointer rounded-full',
											current === color && 'ring-2 ring-ink ring-offset-1 ring-offset-paper'
										]}
										onclick={() => reader.changeLabel(label.id, { color })}
									>
										<LabelDot {color} class="flex-1" />
									</button>
								{/each}
								<button
									type="button"
									role="menuitemradio"
									aria-checked={!offered}
									aria-label={m.labels.otherColor}
									title={m.labels.otherColor}
									class={[
										'any-color size-5 cursor-pointer rounded-full',
										!offered && 'ring-2 ring-ink ring-offset-1 ring-offset-paper'
									]}
									onclick={() => {
										picked = current;
										recoloring = label;
									}}
								></button>
							</div>
							<button
								type="button"
								role="menuitem"
								class="menu-item"
								onclick={() => (removing = label)}
							>
								{m.labels.toRemove}
							</button>
						</Menu>
					</div>
				{/if}
			</li>
		{/each}
	</ul>
{/if}

{#if recoloring}
	{@const label = recoloring}
	<Dialog title={m.labels.colorOf(label.title)} onclose={() => (recoloring = null)}>
		<form onsubmit={(event) => recolor(event, label)}>
			<div class="flex flex-wrap items-center gap-3">
				<input
					type="color"
					class="h-11 w-16 cursor-pointer rounded border border-field bg-paper p-1"
					aria-label={m.labels.color}
					bind:value={picked}
				/>
				<Badge kind="label" color={picked}>{label.title}</Badge>
			</div>
			<div class="mt-4 flex gap-2">
				<button type="submit" class="primary">{m.common.save}</button>
				<button type="button" class="tool" onclick={() => (recoloring = null)}>
					{m.common.cancel}
				</button>
			</div>
		</form>
	</Dialog>
{/if}

{#if removing}
	{@const label = removing}
	<Dialog title={m.labels.removeTitle} onclose={() => (removing = null)}>
		<p class="text-sm">{m.labels.removeText(label.title)}</p>
		<div class="mt-4 flex gap-2">
			<button
				type="button"
				class="danger"
				onclick={() => {
					reader.removeLabel(label.id);
					removing = null;
				}}
			>
				{m.labels.remove}
			</button>
			<button type="button" class="tool" onclick={() => (removing = null)}>
				{m.common.cancel}
			</button>
		</div>
	</Dialog>
{/if}
