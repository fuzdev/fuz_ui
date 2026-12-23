<!--
@component

A fixed-width `aside` column on the left and a fluid column on the right. With a bounded height,
each column scrolls on its own.

When the layout is narrower than fuz_css's `sm` breakpoint, the columns stack. The aside
collapses behind a toggle, which opens it in flow above the content. Navigation and a hash change
close it again. The width that counts is the layout's own, not the viewport's. With a bounded
height the stacked layout scrolls as one column and the toggle sticks to its top. Otherwise the
page scrolls, and the toggle with it.

The root is an `inline-size` query container, so it can't take its width from its content. Placed
where it would shrink to fit, it collapses to zero width. Examples are an inline-block, an
absolutely positioned box without a width, and a flex row item that doesn't grow.

It needs the SvelteKit runtime, because it closes the aside from `afterNavigate`. Without JS the
stacked aside can't be opened.

The aside column is a plain `<div>`, so render its landmark in the `aside` snippet: a
`<nav aria-label>` for navigation links, or an `<aside aria-label>` for other content.

@cssprop --column_layout_aside_width - width of the aside column beside the content, `280px` by default
@cssprop --column_layout_toggle_bg - background of the stacked toggle bar, `--shade_00` by default. Content scrolls under it, so keep it opaque.
-->
<script lang="ts">
	import { tick, type Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { afterNavigate } from '$app/navigation';

	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';

	const {
		aside,
		children,
		aside_width,
		toggle_label: toggle_label_prop,
		class: class_name = '',
		...rest
	}: SvelteHTMLElements['div'] & {
		aside: Snippet;
		children: Snippet;
		/**
		 * The aside column's width as a CSS length, set inline as `--column_layout_aside_width`.
		 * Leave it out to set that variable from CSS.
		 */
		aside_width?: string;
		/** The stacked toggle's text. Defaults to the texts' `column_layout_toggle`. */
		toggle_label?: string;
	} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const toggle_label = $derived(toggle_label_prop ?? texts.column_layout_toggle());

	const uid = $props.id();
	const aside_id = `${uid}-aside`;

	let aside_open = $state(false);

	let toggle_bar_el: HTMLDivElement;
	let aside_el: HTMLDivElement;

	const toggle_aside = async (): Promise<void> => {
		aside_open = !aside_open;
		await tick();
		// closed, or closed again before the DOM settled
		if (!aside_open) return;
		// the aside goes in above the content, and scroll anchoring keeps the
		// content where it was, so opening while scrolled - the stacked body,
		// or the page past a toggle half out of view - leaves the aside above
		// the view; bring its start back under the toggle, whether the toggle
		// sticks (bounded) or sits just above it (growing)
		const bar = toggle_bar_el.getBoundingClientRect();
		if (aside_el.getBoundingClientRect().top >= Math.max(0, bar.bottom)) return;
		aside_el.style.scrollMarginTop = `${bar.height}px`;
		aside_el.scrollIntoView({ block: 'start' });
	};

	afterNavigate(() => {
		aside_open = false;
	});
</script>

<svelte:window onhashchange={() => (aside_open = false)} />

<div
	class={['column-layout', class_name]}
	style:--column_layout_aside_width={aside_width}
	{...rest}
>
	<div class={['column-layout-body', { 'aside-open': aside_open }]}>
		<div class="column-toggle-bar" bind:this={toggle_bar_el}>
			<button
				type="button"
				class="column-toggle menuitem plain"
				aria-expanded={aside_open}
				aria-controls={aside_id}
				onclick={toggle_aside}
			>
				{toggle_label}
				<span class="chevron" aria-hidden="true"></span>
			</button>
		</div>
		<div id={aside_id} class="column-fixed" bind:this={aside_el}>
			{@render aside()}
		</div>
		<div class="column-fluid">
			{@render children()}
		</div>
	</div>
</div>

<style>
	.column-layout {
		container: column_layout / inline-size;
		height: 100%;
	}

	.column-layout-body {
		display: flex;
		height: 100%;
	}

	.column-toggle-bar {
		display: none;
	}

	.column-fixed {
		width: var(--column_layout_aside_width, 280px);
		min-width: var(--column_layout_aside_width, 280px);
		height: 100%;
		overflow: auto;
	}

	.column-fluid {
		flex: 1;
		height: 100%;
		min-width: 0;
		overflow: auto;
	}

	/* fuz_css's `sm` breakpoint is the media query `40rem`, where `rem` is the
	   initial font size; in a container query `rem` reads the root, which
	   fuz_css sets to 62.5%, so `64rem` is the same width at any user font
	   size - keep in sync with `sm` in fuz_css's `modifiers.ts` */
	@container column_layout (width < 64rem) {
		.column-layout-body {
			flex-direction: column;
			overflow: auto;
		}
		.column-toggle-bar {
			display: block;
			position: sticky;
			top: 0;
			z-index: 1;
			background-color: var(--column_layout_toggle_bg, var(--shade_00));
		}
		/* `flex: none` because the aside scrolls, so it would otherwise shrink
		   to nothing in the body's fixed height */
		.column-layout-body > .column-fixed {
			flex: none;
			width: auto;
			min-width: 0;
			height: auto;
		}
		.column-layout-body:not(.aside-open) > .column-fixed {
			display: none;
		}
		.column-fluid {
			flex: none;
			height: auto;
		}
		.column-layout-body.aside-open > .column-toggle-bar .chevron {
			rotate: 90deg;
		}
	}
</style>
