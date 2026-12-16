<script lang="ts">
	// Inviting others: a link lets somebody make an account. A reader has as many
	// invitations as whoever runs the server gave them, an admin can always
	// invite. A link brings accounts, which outlast the session, so it takes the
	// password and a code, or a passkey. It is shown once, right after it is made.
	import { onMount } from 'svelte';
	import { formatAgo, formatFull } from '#lib/format.ts';
	import { m } from '#lib/i18n/index.ts';
	import type {
		AccountSettings,
		InviteRefusal,
		Invites,
		PasskeyProof as PasskeyProofAnswer
	} from '#lib/account.ts';
	import type { Reader } from '#lib/reader.ts';
	import Icon from './Icon.svelte';
	import PasskeyProof from './PasskeyProof.svelte';

	let { reader, accountSettings }: { reader: Reader; accountSettings: AccountSettings } = $props();

	let list = $state.raw<Invites | null>(null);
	/** Asked and no answer came. */
	let failed = $state(false);
	let uses = $state(1);
	let password = $state('');
	let code = $state('');
	let needsCode = $state(false);
	let busy = $state(false);
	/** The link that was just made, until another one is. */
	let link: string | null = $state(null);
	let copied = $state(false);
	let problem: InviteRefusal | null = $state(null);
	const now = Date.now();

	/** The most accounts one link can be for. */
	const MAX_USES = 1000;
	const left = $derived(list?.left);
	const admin = $derived(list !== null && left === undefined);
	const most = $derived(admin ? MAX_USES : Math.min(MAX_USES, left ?? 0));
	const hasPassword = $derived(reader.account?.password !== false);
	const said = $derived.by(() => {
		if (problem === 'noneLeft') return m.invites.noneLeft;
		if (problem === null || problem === 'unreachable') return m.invites.failed;
		return m.settings.apps.refusals[problem];
	});

	async function load() {
		const answer = await accountSettings.invites();
		failed = answer === null;
		if (answer) list = answer;
	}

	onMount(() => {
		void load();
		void accountSettings.secondFactor().then((state) => (needsCode = state?.on ?? false));
	});

	async function make(event: SubmitEvent) {
		event.preventDefault();
		await makeWith();
	}

	/** Makes the link, with password and code, or with a passkey's proof. */
	async function makeWith(passkey?: PasskeyProofAnswer) {
		if (busy) return;
		busy = true;
		problem = null;
		copied = false;
		const made = await accountSettings.invite(uses, password, code, passkey);
		busy = false;
		password = '';
		code = '';
		if (typeof made === 'string') {
			problem = made;
			if (made === 'codeNeeded') needsCode = true;
		} else {
			link = made.link;
		}
		await load();
	}

	async function revoke(id: number) {
		if (await accountSettings.revokeInvite(id)) await load();
		else problem = 'unreachable';
	}

	async function copy() {
		if (!link) return;
		try {
			await navigator.clipboard.writeText(link);
			copied = true;
		} catch {
			// Without the clipboard the link is there to be marked and copied by hand.
		}
	}

	const select = (event: FocusEvent) => (event.currentTarget as HTMLInputElement).select();
</script>

<div class="space-y-4 text-sm">
	<p class="text-soft">{m.invites.intro}</p>

	{#if list}
		<p>
			{admin ? m.invites.admin : m.invites.left(left ?? 0)}
			<span class="text-soft">{m.invites.goodFor(list.days)}</span>
		</p>

		{#if most > 0}
			<form class="flex flex-wrap items-end gap-2" onsubmit={make}>
				<label class="block">
					<span class="font-medium">{m.invites.uses}</span>
					<input
						class="mt-1 block w-28 rounded py-1 text-sm"
						type="number"
						min="1"
						max={most}
						required
						bind:value={uses}
					/>
				</label>
				{#if hasPassword}
					<label class="block">
						<span class="font-medium">{m.settings.apps.password}</span>
						<input
							class="mt-1 block w-56 rounded py-1 text-sm"
							type="password"
							autocomplete="current-password"
							bind:value={password}
						/>
					</label>
				{/if}
				{#if needsCode}
					<label class="block">
						<span class="font-medium">{m.settings.apps.code}</span>
						<input
							class="mt-1 block w-40 rounded py-1 text-sm tracking-widest"
							autocomplete="one-time-code"
							maxlength="32"
							bind:value={code}
						/>
					</label>
				{/if}
				<button type="submit" class="primary" disabled={busy}>
					{m.invites.make}
				</button>
			</form>
			<PasskeyProof {accountSettings} disabled={busy} onproof={makeWith} />
		{/if}

		{#if problem}
			<p class="flex gap-2 rounded bg-panel px-3 py-2" role="alert">
				<span class="mt-0.5 text-warn"><Icon name="warning" /></span>
				<span>{said}</span>
			</p>
		{/if}

		{#if link}
			<div class="rounded-md border border-line bg-panel p-3">
				<label class="font-medium" for="invite-link">{m.invites.link}</label>
				<div class="mt-1 flex gap-2">
					<input
						id="invite-link"
						class="block min-w-0 flex-1 rounded py-1 font-mono text-xs"
						readonly
						value={link}
						onfocus={select}
					/>
					<button type="button" class="tool" onclick={copy}>
						{copied ? m.invites.copied : m.invites.copy}
					</button>
				</div>
			</div>
		{/if}

		<section>
			<h3 class="font-semibold">{m.invites.yours}</h3>
			<ul class="mt-2 divide-y divide-line rounded-md border border-line">
				{#each list.invites as invite (invite.id)}
					{@const made = formatAgo(Date.parse(invite.created_at), now)}
					<li class="flex items-center gap-3 px-3 py-2">
						<div class={['min-w-0 flex-1', !invite.usable && 'text-soft']}>
							<p>{m.invites.used(invite.uses, invite.max_uses)}</p>
							<p class="text-xs text-soft">
								{#if invite.revoked}
									{m.invites.revoked}
								{:else if invite.uses >= invite.max_uses}
									{m.invites.usedUp}
								{:else if invite.usable}
									{m.invites.until(formatFull(Date.parse(invite.expires_at)))}
								{:else}
									{m.invites.ran(formatFull(Date.parse(invite.expires_at)))}
								{/if}
							</p>
						</div>
						{#if invite.usable}
							<button
								type="button"
								class="plain px-2 py-1"
								aria-label={m.invites.revokeLink(made)}
								onclick={() => revoke(invite.id)}
							>
								{m.invites.revoke}
							</button>
						{/if}
					</li>
				{:else}
					<li class="px-3 py-2 text-soft">{m.invites.none}</li>
				{/each}
			</ul>
		</section>
	{:else if failed}
		<p class="text-warn" role="alert">{m.invites.failed}</p>
	{:else}
		<p class="text-soft" role="status">{m.list.loadingList}</p>
	{/if}
</div>
