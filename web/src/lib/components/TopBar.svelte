<script lang="ts">
	// The bar across the top: the sidebar switch, the name, the search, and on the
	// right whether what is shown is live, the keyboard help, the settings and who
	// is logged in. The menu of the account holds the account's own settings and
	// logging out. With made-up data there are the demo's own switches instead of
	// an account, and they lead to what a reader with an account finds in its menu.
	import { MediaQuery } from 'svelte/reactivity';
	import { tabsOf, type AccountSettings, type AppPasswordKeeper } from '#lib/account.ts';
	import { APP_SETTINGS, inAndroidApp } from '#lib/app.ts';
	import { install } from '#lib/install.svelte.ts';
	import type { Reader } from '#lib/reader.ts';
	import { m } from '#lib/i18n/index.ts';
	import ConnectionSign from './ConnectionSign.svelte';
	import Icon from './Icon.svelte';
	import Menu from './Menu.svelte';

	let {
		reader,
		accountSettings = null,
		apps = null,
		sidebarOpen,
		ontogglesidebar,
		onsettings,
		onaccount,
		onhelp,
		onstatus
	}: {
		reader: Reader;
		accountSettings?: AccountSettings | null;
		apps?: AppPasswordKeeper | null;
		sidebarOpen: boolean;
		ontogglesidebar: () => void;
		onsettings: () => void;
		/** Opens the settings of the account itself. */
		onaccount: () => void;
		onhelp: () => void;
		/** Opens the status of the server, for admins. */
		onstatus: () => void;
	} = $props();

	const demo = $derived(reader.demo);
	/** The account's own settings, where there are any of them. */
	const hasAccountSettings = $derived(tabsOf(reader, accountSettings, apps).length > 0);

	let field = $state<HTMLInputElement>();
	/** A phone's search field has room for one word of a hint only. */
	const wide = new MediaQuery('(min-width: 40rem)', true);

	/** Empties the search and leaves the reader in the field, to type anew. */
	function clear() {
		reader.query = '';
		field?.focus();
	}

	/** Searching from the start page searches all articles. */
	function search(words: string) {
		if (reader.stream.kind === 'home' && words.trim()) reader.show({ kind: 'all' });
		reader.query = words;
	}

	/** The demo's own switch: change the open article, to try the versions. */
	function revise() {
		const article = reader.current;
		if (article) demo?.revise(article, m.demo.revised);
	}
</script>

<header class="flex h-12 shrink-0 items-center gap-1.5 border-b border-line bg-panel px-2 sm:gap-2">
	<!-- On a touch screen the sidebar's switch is the size of a fingertip. -->
	<button
		type="button"
		class="plain size-11 shrink-0 pointer-fine:size-9"
		aria-pressed={sidebarOpen}
		aria-label={sidebarOpen ? m.nav.closeSidebar : m.nav.openSidebar}
		title={sidebarOpen ? m.nav.closeSidebar : m.nav.openSidebar}
		onclick={ontogglesidebar}
	>
		<Icon name="sidebar" class="size-6 pointer-fine:size-5" />
	</button>

	<button
		type="button"
		class="flex cursor-pointer items-center gap-2 text-lg font-semibold tracking-tight"
		onclick={() => reader.show({ kind: 'home' })}
	>
		<svg class="size-6" viewBox="0 0 24 24" aria-hidden="true">
			<rect width="24" height="24" rx="5" fill="var(--color-accent)" />
			<g fill="none" stroke="var(--color-on-accent)" stroke-width="2.4" stroke-linecap="round">
				<path d="M7 11a6 6 0 0 1 6 6" />
				<path d="M7 6a11 11 0 0 1 11 11" />
			</g>
			<circle cx="7.6" cy="16.6" r="1.6" fill="var(--color-on-accent)" />
		</svg>
		<span class="hidden sm:inline">rueder</span>
	</button>

	{#if demo}
		<Menu
			class="reach cursor-pointer rounded-full border border-line px-2 py-0.5 text-xs font-medium whitespace-nowrap text-soft hover:bg-hover"
			title={m.demo.note}
		>
			{#snippet button()}
				{m.demo.badge}
			{/snippet}
			<p class="max-w-64 px-3 py-1.5 text-xs text-soft">{m.demo.note}</p>
			<button type="button" role="menuitem" class="menu-item" onclick={() => demo?.arrive()}>
				<Icon name="plus" />
				{m.demo.arrive}
			</button>
			<!-- On a phone the bar has no room for the switch of new articles. -->
			<button
				type="button"
				role="menuitem"
				class="menu-item md:hidden"
				onclick={() => demo && (demo.live = !demo.live)}
			>
				<Icon name={demo.live ? 'pause' : 'play'} />
				{demo.live ? m.demo.pause : m.demo.resume}
			</button>
			<button
				type="button"
				role="menuitem"
				class="menu-item disabled:opacity-50"
				disabled={!reader.current}
				title={reader.current ? undefined : m.demo.reviseHint}
				onclick={revise}
			>
				<Icon name="versions" />
				{m.demo.revise}
			</button>
			{#if hasAccountSettings}
				<button type="button" role="menuitem" class="menu-item" onclick={onaccount}>
					<Icon name="user" />
					{m.nav.accountSettings}
				</button>
			{/if}
			{#if reader.can.status}
				<button type="button" role="menuitem" class="menu-item" onclick={onstatus}>
					<Icon name="pulse" />
					{m.status.open}
				</button>
			{/if}
		</Menu>
	{/if}

	<div class="relative mx-auto w-full max-w-xl">
		<label class="block">
			<span class="sr-only">{m.nav.search}</span>
			<span class="pointer-events-none absolute inset-y-0 inset-s-2.5 flex items-center text-soft">
				<Icon name="search" />
			</span>
			<input
				bind:this={field}
				type="search"
				class="h-8 w-full rounded border-line py-0 ps-8 pe-8 text-sm"
				placeholder={wide.current ? m.nav.searchPlaceholder : m.nav.search}
				value={reader.query}
				oninput={(event) => search(event.currentTarget.value)}
				onkeydown={(event) => event.key === 'Escape' && event.currentTarget.blur()}
			/>
		</label>
		{#if reader.query}
			<button
				type="button"
				class="plain absolute inset-e-0.5 top-1/2 size-7 -translate-y-1/2 text-soft"
				aria-label={m.nav.clearSearch}
				title={m.nav.clearSearch}
				onclick={clear}
			>
				<Icon name="close" />
			</button>
		{/if}
	</div>

	<ConnectionSign {reader} />
	{#if demo}
		<button
			type="button"
			class="plain hidden h-8 gap-1.5 px-2 text-sm md:inline-flex"
			aria-pressed={demo.live}
			title={demo.live ? m.nav.liveOn : m.nav.liveOff}
			onclick={() => (demo.live = !demo.live)}
		>
			<Icon name={demo.live ? 'pause' : 'play'} />
			{demo.live ? m.nav.live : m.nav.paused}
		</button>
	{/if}
	<button
		type="button"
		class="plain hidden size-9 sm:inline-flex"
		aria-label={m.nav.shortcuts}
		title={m.nav.shortcuts}
		onclick={onhelp}
	>
		<Icon name="keyboard" class="size-5" />
	</button>
	<button
		type="button"
		class="plain size-9"
		aria-label={m.nav.settings}
		title={m.nav.settings}
		onclick={onsettings}
	>
		<Icon name="settings" class="size-5" />
	</button>
	{#if reader.account}
		<Menu
			class="plain h-9 gap-1.5 px-2 text-sm"
			align="end"
			label={m.nav.account(reader.account.name)}
			title={m.nav.account(reader.account.name)}
		>
			{#snippet button()}
				<Icon name="user" class="size-5" />
			{/snippet}
			<p class="px-3 py-1.5 text-xs text-soft">{m.nav.account(reader.account.name)}</p>
			{#if inAndroidApp()}
				<!-- Back to the app's own start page, to change the server or the app's updates. -->
				<a role="menuitem" class="menu-item" href={APP_SETTINGS}>
					<Icon name="settings" />
					{m.nav.appSettings}
				</a>
			{/if}
			{#if hasAccountSettings}
				<button type="button" role="menuitem" class="menu-item" onclick={onaccount}>
					<Icon name="user" />
					{m.nav.accountSettings}
				</button>
			{/if}
			{#if reader.can.status}
				<button type="button" role="menuitem" class="menu-item" onclick={onstatus}>
					<Icon name="pulse" />
					{m.status.open}
				</button>
			{/if}
			{#if install.offer}
				<!-- Where the browser would install the page as an app; the dialog is its own. -->
				<button type="button" role="menuitem" class="menu-item" onclick={() => install.offer?.()}>
					<Icon name="install" />
					{m.nav.install}
				</button>
			{:else if install.safari}
				<p class="max-w-64 px-3 py-1.5 text-xs text-soft">{m.nav.installSafari}</p>
			{/if}
			<button type="button" role="menuitem" class="menu-item" onclick={() => reader.signOut()}>
				<Icon name="logout" />
				{m.nav.logout}
			</button>
			{#if reader.legal}
				<!-- The operator's texts, where the server names them. -->
				<hr class="my-1 border-line" />
				{#each [[reader.legal.imprint, m.legal.imprint], [reader.legal.privacy, m.legal.privacy], [reader.legal.terms, m.legal.terms]] as [href, label] (label)}
					{#if href}
						<a
							role="menuitem"
							class="menu-item text-soft"
							{href}
							target="_blank"
							rel="noopener noreferrer"
						>
							{label}
						</a>
					{/if}
				{/each}
			{/if}
		</Menu>
	{/if}
</header>
