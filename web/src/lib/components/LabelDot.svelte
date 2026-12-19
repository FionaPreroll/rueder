<script lang="ts">
	// The dot of a label in its color, in a shade per theme that stands out from
	// every ground (`labelShade`); without a `style` attribute, which the
	// Content-Security-Policy refuses, as the shades are worked out.
	import type { ClassValue, HTMLAttributes } from 'svelte/elements';
	import { labelShade } from '#lib/model.ts';

	let {
		color,
		class: look,
		...rest
	}: { color: string; class?: ClassValue } & HTMLAttributes<HTMLSpanElement> = $props();
</script>

<span
	{...rest}
	class={['shrink-0 rounded-full bg-(--label-light) dark:bg-(--label-dark)', look]}
	style:--label-light={labelShade(color, 'light')}
	style:--label-dark={labelShade(color, 'dark')}
></span>
