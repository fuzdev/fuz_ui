<!--
@component

A bar of `Tab` links between routes. It's a plain `<nav>` and not a `role="tablist"`, since ARIA
tabs switch content in place and each of these goes to a page.

The bar stays one row. Past its width it scrolls sideways, and an edge fades while it hides tabs.
The selected tab scrolls into view, without scrolling the page.

A `class` of `unstyled` drops the line under the bar and the margin below it. The tabs are in an
element of their own inside the nav, so a class that lays out children, like `gap_md`, doesn't
reach them.

Set the CSS variables with `style` or on an ancestor. Passed as `--name` props they make Svelte
wrap the nav in an element, where it loses the margin below it.

@cssprop --tabs_link_padding - padding of each tab's link, `--space_xs --space_md` by default
@cssprop --tabs_underline_color - color of the line under the selected tab, `--accent_50` by default
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';

	const {
		label,
		onscroll,
		children,
		...rest
	}: OmitStrict<SvelteHTMLElements['nav'], 'aria-label' | 'children'> & {
		/**
		 * The nav's accessible name, which sets it apart from the page's other navs. It's required
		 * unless `aria-labelledby` has the `id` of a visible title.
		 */
		label?: string;
		children: Snippet;
	} & ({ label: string } | { 'aria-labelledby': string }) = $props();

	// unset until the script measures, for the fade that needs none
	let bar_width: number | undefined = $state.raw();
	let content_width = $state.raw(0);
	// how far the bar is scrolled from its start, the right end when right to left
	let scrolled = $state.raw(0);

	const overflow = $derived(content_width - (bar_width ?? 0));
	// a pixel's slack, since `scrollLeft` can land fractionally short of its end
	const hidden_start = $derived(Math.min(scrolled, overflow) > 1);
	const hidden_end = $derived(overflow - scrolled > 1);

	const read_scrolled = (bar: HTMLElement): void => {
		// right to left, `scrollLeft` is 0 at the right end and negative from there
		scrolled = getComputedStyle(bar).direction === 'rtl' ? -bar.scrollLeft : bar.scrollLeft;
	};
</script>

<nav
	{...rest}
	class={[
		'tabs',
		{
			unmeasured: bar_width === undefined,
			'hidden-start': hidden_start,
			'hidden-end': hidden_end
		},
		rest.class
	]}
	aria-label={label}
	bind:clientWidth={bar_width}
	onscroll={(e) => {
		read_scrolled(e.currentTarget);
		onscroll?.(e);
	}}
	{@attach read_scrolled}
>
	<div class="tabs-content" bind:clientWidth={content_width}>
		{@render children()}
	</div>
</nav>

<style>
	.tabs {
		/* the offset parent `Tab` measures against to scroll itself into view */
		position: relative;
		display: flex;
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scrollbar-width: thin;
		--fade_width: var(--space_xl3);
		--fade_start: 0px;
		--fade_end: 0px;
		--fade_direction: to right;
		/* so a tab scrolled into view, by selection or by focus, lands clear of a fade */
		scroll-padding-inline: var(--fade_width);
		/* only the mask's alpha counts, so the opaque stop's color is arbitrary */
		mask-image: linear-gradient(
			var(--fade_direction),
			transparent,
			black var(--fade_start),
			black calc(100% - var(--fade_end)),
			transparent
		);
	}

	.tabs:dir(rtl) {
		--fade_direction: to left;
	}

	.hidden-start {
		--fade_start: var(--fade_width);
	}

	.hidden-end {
		--fade_end: var(--fade_width);
	}

	/* the end's fade before the script runs, where the browser has scroll timelines. A bar that
		fits has nothing to scroll, so its timeline is inactive and it gets none */
	.unmeasured {
		animation: tabs-hidden-end linear;
		animation-timeline: scroll(self inline);
	}

	@keyframes tabs-hidden-end {
		from,
		99% {
			--fade_end: var(--fade_width);
		}
	}

	/* as wide as its tabs, and at least as wide as the bar */
	.tabs-content {
		display: flex;
		flex: 1 0 auto;
	}

	/* a shadow and not a border, so the selected tab's underline covers it. Over a border it takes
		a negative margin, which display scaling rounds apart from the border, and then the bar
		scrolls vertically */
	.tabs:not(:global(.unstyled)) .tabs-content {
		box-shadow: inset 0 calc(-1 * var(--border_width)) 0 var(--border_color_30);
	}

	/* forced colors drop shadows */
	@media (forced-colors: active) {
		.tabs:not(:global(.unstyled)) .tabs-content {
			border-bottom: var(--border_width) solid;
		}
	}
</style>
