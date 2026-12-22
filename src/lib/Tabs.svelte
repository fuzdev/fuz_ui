<!--
@component

A bar of `Tab` links between routes. It's a plain `<nav>` and not a `role="tablist"`, since ARIA
tabs switch content in place and each of these goes to a page.

The bar stays one row. Past its width it scrolls sideways, and an edge fades while it hides tabs.
The selected tab scrolls into view, without scrolling the page.

A `class` of `unstyled` drops the line under the bar and the margin below it.

Set the CSS variables with `style` or on an ancestor. Passed as `--name` props they make Svelte
wrap the nav in an element, where it loses the margin below it.

@cssprop --tabs_link_padding - padding of each tab's link, `--space_xs --space_md` by default
@cssprop --tabs_underline_color - color of the line under the selected tab, `--accent_50` by default
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { on } from 'svelte/events';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';

	const {
		label,
		children,
		...rest
	}: OmitStrict<SvelteHTMLElements['nav'], 'aria-label' | 'children'> & {
		/** The nav's accessible name, which sets it apart from the page's other navs. */
		label?: string;
		children: Snippet;
	} = $props();

	let hidden_left = $state.raw(false);
	let hidden_right = $state.raw(false);

	const track_hidden: Attachment<HTMLElement> = (el) => {
		const update = (): void => {
			const overflow = el.scrollWidth - el.clientWidth;
			// right to left, `scrollLeft` is 0 at the right end and negative from there
			const rtl = getComputedStyle(el).direction === 'rtl';
			const left = rtl ? overflow + el.scrollLeft : el.scrollLeft;
			// a pixel's slack, since `scrollLeft` can land fractionally short of its end
			hidden_left = left > 1;
			hidden_right = left < overflow - 1;
		};
		update();
		const scroll_cleanup = on(el, 'scroll', update, { passive: true });
		const resized = new ResizeObserver(update);
		resized.observe(el);
		// a tab added, removed, renamed, or restyled (a preview's italic) changes the width of
		// the bar's content and not the bar's own
		const changed = new MutationObserver(update);
		changed.observe(el, {
			childList: true,
			subtree: true,
			characterData: true,
			attributes: true,
			attributeFilter: ['class']
		});
		return () => {
			scroll_cleanup();
			resized.disconnect();
			changed.disconnect();
		};
	};
</script>

<nav
	{...rest}
	class={['tabs', rest.class, { 'hidden-left': hidden_left, 'hidden-right': hidden_right }]}
	aria-label={label}
	{@attach track_hidden}
>
	{@render children()}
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
		--fade_left: 0px;
		--fade_right: 0px;
		/* so a tab scrolled into view, by selection or by focus, lands clear of a fade */
		scroll-padding-inline: var(--fade_width);
		/* only the mask's alpha counts, so the opaque stop's color is arbitrary */
		mask-image: linear-gradient(
			to right,
			transparent,
			black var(--fade_left),
			black calc(100% - var(--fade_right)),
			transparent
		);
	}

	/* a shadow and not a border, so the selected tab's underline paints over it inside the scroll
		box. Over a border it would take a negative margin, and the box would scroll vertically */
	.tabs:not(:global(.unstyled)) {
		box-shadow: inset 0 calc(-1 * var(--border_width)) 0 var(--border_color_30);
	}

	.hidden-left {
		--fade_left: var(--fade_width);
	}

	.hidden-right {
		--fade_right: var(--fade_width);
	}
</style>
