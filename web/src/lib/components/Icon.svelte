<script lang="ts" module>
	// Line icons on a 24 grid, each a single path.
	const paths = {
		star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.2 1 5.9L12 17l-5.2 2.8 1-5.9-4.3-4.2 5.9-.8z',
		refresh: 'M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5',
		right: 'M9 6l6 6-6 6',
		down: 'M6 9l6 6 6-6',
		up: 'M6 15l6-6 6 6',
		list: 'M4 6h16M4 12h16M4 18h16',
		sidebar: 'M3 5h18v14H3zM9 5v14',
		stack: 'M12 4l9 5-9 5-9-5zM3 14l9 5 9-5',
		feed: 'M5 19h.01M5 12a7 7 0 0 1 7 7M5 5a14 14 0 0 1 14 14',
		filter: 'M4 6h16M7 12h10M10 18h4',
		unread: 'M4 6h16M7 12h10M10 18h4M19 17a2 2 0 1 0 0-.01',
		expanded: 'M4 5h16v5H4zM4 14h16v5H4z',
		split: 'M3 5h18v14H3zM8 5v14M14 5v14M10 9h2M10 12h2M10 15h2',
		magazine: 'M3 4h18v8H3zM3 15h5v5H3zM10 15h4v5h-4zM16 15h5v5h-5z',
		settings:
			'M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1M15 4v4M9 10v4M17 16v4M13 6a2 2 0 1 0 4 0 2 2 0 0 0-4 0M7 12a2 2 0 1 0 4 0 2 2 0 0 0-4 0M15 18a2 2 0 1 0 4 0 2 2 0 0 0-4 0',
		search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5',
		zoomIn: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5M8 11h6M11 8v6',
		zoomOut: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5M8 11h6',
		close: 'M6 6l12 12M18 6L6 18',
		folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
		plus: 'M12 5v14M5 12h14',
		warning: 'M12 4l9 16H3zM12 10v4M12 17.2v.1',
		check: 'M5 12.5l4.5 4.5L19 7.5',
		external: 'M14 5h5v5M19 5l-8 8M11 7H6a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1v-5',
		home: 'M4 11l8-7 8 7M6 10v9h12v-9',
		tag: 'M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9zM7.5 7.5h.01',
		clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
		hidden:
			'M3 3l18 18M10.6 6.2A9.6 9.6 0 0 1 12 6c5 0 9 6 9 6a15 15 0 0 1-2.6 3M6.5 7.6A15 15 0 0 0 3 12s4 6 9 6a9 9 0 0 0 3.4-.7M9.9 9.9a3 3 0 0 0 4.2 4.2',
		more: 'M4 12a1 1 0 1 0 2 0 1 1 0 0 0-2 0M11 12a1 1 0 1 0 2 0 1 1 0 0 0-2 0M18 12a1 1 0 1 0 2 0 1 1 0 0 0-2 0',
		keyboard: 'M3 7h18v10H3zM7 11h.01M11 11h.01M15 11h.01M8 14h8',
		versions: 'M12 7v5l3 2M12 21a9 9 0 1 0-9-9M3 5v4h4',
		user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20a8 8 0 0 1 16 0',
		logout: 'M10 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h4M15 8l4 4-4 4M19 12H9',
		pause: 'M8 5v14M16 5v14',
		play: 'M7 5l12 7-12 7z',
		pulse: 'M3 12h4l3-7 4 14 3-7h4',
		block: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM5.6 5.6l12.8 12.8',
		install: 'M12 4v10M8 10l4 4 4-4M5 17v2a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2',
		info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.8v.1'
	} as const;

	export type IconName = keyof typeof paths;

	/** The icons that point the way one reads or show the sidebar's side, so that a page written
	 * from right to left mirrors them. */
	const forward: ReadonlySet<IconName> = new Set(['right', 'logout', 'sidebar']);
</script>

<script lang="ts">
	let {
		name,
		filled = false,
		class: size = 'size-4'
	}: { name: IconName; filled?: boolean; class?: string } = $props();
</script>

<svg
	class={['shrink-0', size, forward.has(name) && 'rtl:-scale-x-100']}
	viewBox="0 0 24 24"
	fill={filled ? 'currentColor' : 'none'}
	stroke="currentColor"
	stroke-width="2"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
>
	<path d={paths[name]} />
</svg>
