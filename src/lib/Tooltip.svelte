<script lang="ts">
	/**
	 * The surface of a tooltip: a small pane of text, hidden until its
	 * `TooltipState` shows it, then in the top layer against the state's
	 * trigger.
	 *
	 * For a string, `tooltip` mounts one for you. Render your
	 * own for content with formatting: `children` in place of `text`, never
	 * anything to interact with, since a tooltip takes no focus. It stays in
	 * the document while hidden, so the trigger's `aria-describedby` (or
	 * `aria-labelledby`), written once the two attach, always has its target.
	 *
	 * It sits against the trigger wherever it renders, so put it where it does
	 * no harm: inside the same modal `<dialog>` as the trigger, where it has
	 * one, and not where a sibling selector counts it (after it, the trigger
	 * is no longer a `:last-child`). It's a `<span>`, safe inside a `<p>`.
	 *
	 * Its surface is fuz_css's `pane` at a small size, with a `margin` that is
	 * its gap from the trigger and from the viewport's edges (see
	 * `anchor_placement.ts`). The defaults sit in the `fuz.components` layer,
	 * so a class overrides each, and other props go to the `<span>`.
	 *
	 * @example
	 * ```svelte
	 * <!-- with `const save_tooltip = new TooltipState();` -->
	 * <button type="button" {@attach save_tooltip.trigger}>save</button>
	 * <Tooltip tooltip={save_tooltip}>save the draft <kbd>ctrl</kbd> <kbd>s</kbd></Tooltip>
	 * ```
	 *
	 * @module
	 */

	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';

	import type { TooltipState } from './tooltip_state.svelte.ts';

	const {
		tooltip,
		text,
		children,
		...rest
	}: OmitStrict<SvelteHTMLElements['span'], 'children' | 'popover' | 'hidden' | 'role'> & {
		/** The state that shows and places it, whose `trigger` is attached to the element it's about. */
		tooltip: TooltipState;
		/** The tooltip's text, in place of `children`. */
		text?: string | undefined;
		/** The tooltip's content, in place of `text`: text and formatting, nothing that takes focus. */
		children?: Snippet | undefined;
	} = $props();

	const id = $props.id();
</script>

<span
	{...rest}
	id={rest.id ?? id}
	role="tooltip"
	popover="manual"
	hidden={!tooltip.visible}
	class={['tooltip pane', rest.class]}
	{@attach tooltip.content}
>
	{#if children}{@render children()}{:else}{text}{/if}
</span>

<style>
	/* defaults, in fuz_css's `fuz.components` layer, below `fuz.utilities`, so
		a class still wins. The statement first: a layer's place is fixed where
		its name first appears, and this sheet may load before fuz_css's */
	@layer fuz.base, fuz.components, fuz.preferences, fuz.theme, fuz.utilities;
	@layer fuz.components {
		:where(.tooltip) {
			/* its gap from the trigger and the viewport's edges */
			margin: var(--space_xs2);
			/* the browser's `[popover]` style, undone */
			border: none;
			overflow: visible;
			/* the base text, whatever colors the place it renders in */
			color: var(--text_80);
			padding: var(--space_xs3) var(--space_xs);
			/* its own width, not what's left of the viewport beside it */
			width: max-content;
			max-width: min(var(--distance_sm), calc(100vw - 2 * var(--space_md)));
			/* its own type, whatever it renders inside (a heading, a button) */
			font-size: var(--font_size_sm);
			font-weight: 400;
			font-style: normal;
			line-height: var(--line_height_sm);
			letter-spacing: normal;
			text-align: start;
			text-transform: none;
			white-space: normal;
			/* the pointer can rest on it */
			pointer-events: auto;
			cursor: default;
			animation: tooltip-in var(--duration_1) ease-out;
		}
	}
	/* unlayered, so a display class doesn't show a hidden one */
	.tooltip[hidden] {
		display: none;
	}
	@keyframes tooltip-in {
		from {
			opacity: 0;
		}
	}
</style>
