<!--
@component

A button that swaps between two forms in place, like reset and restore. It's controlled: a click
swaps nothing itself, so change `swapped` in `onclick`.

Both forms render stacked in one grid cell, so the button keeps the size of the larger and
nothing moves on a swap. It stays one element, so it keeps focus, which swapping two buttons with
`{#if}` drops.

The shown form names the button, so name each form's action ("reset", "restore"). For icon forms,
hide each icon with `aria-hidden` and give each form a `title`, the swapped one through
`swapped_attrs`.
A `title` beside an `aria-label` or a labelled icon becomes the button's description, which
announces the name twice when both say the same.

This isn't an `aria-pressed` toggle, which has one fixed label and needs no component.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';

	type SwapButtonAttrs = OmitStrict<SvelteHTMLElements['button'], 'children'>;

	const {
		swapped = false,
		children,
		swapped_children,
		swapped_attrs,
		...rest
	}: SwapButtonAttrs & {
		/**
		 * Whether the swapped form shows.
		 * @default false
		 */
		swapped?: boolean;
		/** The content shown unless `swapped`. */
		children: Snippet | string;
		/** The content shown while `swapped`. */
		swapped_children: Snippet | string;
		/**
		 * Props that replace the button's own while `swapped`, except `class`, which adds to the
		 * base `class`.
		 */
		swapped_attrs?: SwapButtonAttrs;
	} = $props();

	const attrs = $derived(swapped && swapped_attrs ? { ...rest, ...swapped_attrs } : rest);
</script>

<button
	type="button"
	{...attrs}
	class={['swap-button', rest.class, swapped && swapped_attrs?.class]}
>
	<span class="forms">
		<!-- `aria-hidden` as well as hidden: it holds even where the style doesn't apply -->
		<span class={['form', { shown: !swapped }]} aria-hidden={swapped ? 'true' : undefined}>
			{@render content(children)}
		</span>
		<span class={['form', { shown: swapped }]} aria-hidden={swapped ? undefined : 'true'}>
			{@render content(swapped_children)}
		</span>
	</span>
</button>

{#snippet content(value: Snippet | string)}
	{#if typeof value === 'string'}{value}{:else}{@render value()}{/if}
{/snippet}

<style>
	/* fills a button of a fixed size (`icon_button`), so a `Svg` that scales to
		its container has one, and sizes to the larger form otherwise, whether
		the button lays out as flex or (in a `p`) as a block; gap inherits so a
		gap class on the button reaches each form's content */
	.forms {
		display: grid;
		width: 100%;
		height: 100%;
		gap: inherit;
	}
	/* a flex row like fuz_css's button itself, so a form of an icon and text
		lays out as it would directly in a button */
	.form {
		grid-area: 1 / 1;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: inherit;
	}
	.form:not(.shown) {
		visibility: hidden;
	}
</style>
