<script lang="ts">
	// A feed's icon, through the server's image proxy. Where a feed has none, or it
	// does not load, the feed sign stands in, quietly, so the names stay in line.
	import type { Feed } from '#lib/model.ts';
	import Icon from './Icon.svelte';

	let { feed }: { feed: Feed } = $props();

	/** The address that failed to load, so a new one gets its try. */
	let broken: string | null = $state(null);
</script>

{#if feed.icon && feed.icon !== broken}
	<img
		class="size-4 shrink-0 rounded-sm object-contain"
		src={feed.icon}
		alt=""
		loading="lazy"
		onerror={() => (broken = feed.icon ?? null)}
	/>
{:else}
	<Icon name="feed" class="size-4 text-soft" />
{/if}
