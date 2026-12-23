<!--
@component

The surface of a tooltip: a small pane of text, hidden until its `TooltipState` shows it,
then held against the trigger in the top layer.

`tooltip` mounts one for plain text. Render your own for content with formatting, and
nothing to interact with, since a tooltip takes no focus.

It sits against the trigger wherever it renders. An open modal `<dialog>` makes everything
outside it inert, so render it in the same dialog as the trigger. It counts as a sibling:
placed after a trigger that was the `:last-child`, it becomes the last child instead. It's a
`<span>`, safe inside a `<p>`, and it stays in the document while hidden, so the trigger's
ARIA reference has its target.

Its `margin` is its gap from the trigger and from the viewport's edges (see
`anchor_placement.ts`). The default styles sit in fuz_css's `fuz.components` layer, so a
class overrides them.

@example
```svelte
<script lang="ts">
	const save_tooltip = new TooltipState();
</script>

<button type="button" {@attach save_tooltip.trigger}>save</button>
<Tooltip tooltip={save_tooltip}>save the draft <kbd>ctrl</kbd> <kbd>s</kbd></Tooltip>
```
-->
<script lang="ts">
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
		/** The tooltip's text. `children` wins when both are given. */
		text?: string | undefined;
		/** Text and formatting, nothing that takes focus. */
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
