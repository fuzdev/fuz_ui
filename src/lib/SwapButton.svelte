<!--
@component

A button that swaps between two forms in place, like reset and restore:
`children` and `swapped_children`, with `swapped_attrs` spread over the
rest of the props while `swapped`. It's controlled: a click changes
nothing itself, so the caller's state decides `swapped`, and either form's
`onclick` does the work (one `onclick` that flips serves both).

Both forms render stacked in one grid cell, so the button keeps the width
and height of the larger and nothing after it shifts on a swap. It stays
one element, so it keeps focus, which swapping two buttons with `{#if}`
drops to `<body>`. The hidden form is `visibility: hidden`, out of the
accessible name, so the shown form names the button: name each form's
action ("reset", "restore"). For icon forms, give each form a `title`,
the swapped one through `swapped_attrs`, and leave the icons decorative:
the title names the button and is its tooltip over the whole button. An
`aria-label` or a labelled icon beside a `title` gets the name announced
twice, the title as its description. It isn't an `aria-pressed` toggle: a
fixed label with `aria-pressed` needs no component.

`swapped_attrs` replaces the props it names, except `class`, which adds to
the base `class`.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';

	type SwapButtonAttrs = Omit<SvelteHTMLElements['button'], 'children'>;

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
		/**
		 * The content shown unless `swapped`.
		 */
		children: Snippet | string;
		/**
		 * The content shown while `swapped`.
		 */
		swapped_children: Snippet | string;
		/**
		 * Props spread over the rest while `swapped`, replacing them, except
		 * `class`, which adds to the base `class`.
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
