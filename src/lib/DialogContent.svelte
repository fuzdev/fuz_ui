<!--
@component

The default content surface for `Dialog`: a fuz_css `.pane` card with a close button in its
top-right corner, and a `gutter` around it where a press dismisses the dialog. It must be
inside a `Dialog`, and throws elsewhere.

The surface has no layout of its own, so children stack as blocks. Pass a `class` for one,
like `box` for a centered column or `column` for an uncentered one. It has
`position: relative`, so absolutely positioned content in `children` anchors to it.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes, SvelteHTMLElements } from 'svelte/elements';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';

	import { dialog_context, type DialogContext, type DialogCloseButtonAttrs } from './dialog.ts';
	import { icon_close } from './icons.ts';
	import Svg from './Svg.svelte';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';

	const {
		padding = 'var(--space_xl)',
		pane = true,
		gutter = 'var(--space_xl3)',
		max_width = 'var(--distance_md)',
		close_button = true,
		children,
		...rest
	}: OmitStrict<HTMLAttributes<HTMLDivElement>, 'children'> & {
		/**
		 * The surface's padding. Set to `''` or `'0'` for none, like for a flush image or
		 * content that has its own.
		 * @default 'var(--space_xl)'
		 */
		padding?: string;
		/**
		 * Whether the surface has the fuz_css `.pane` class, with its opaque background,
		 * shadow, and rounded corners. A press inside the surface doesn't dismiss the dialog
		 * either way.
		 * @default true
		 */
		pane?: boolean;
		/**
		 * The surface's margin, and so the area around it where a press dismisses the dialog.
		 * Set to `''` or `'0'` for none.
		 * @default 'var(--space_xl3)'
		 */
		gutter?: string;
		/**
		 * The surface's max width. It shrinks to narrower content. Set to `''` for no cap.
		 * @default 'var(--distance_md)'
		 */
		max_width?: string;
		/**
		 * The close button in the surface's top-right corner: `true` for the default, `false`
		 * for none, or a snippet for your own. The snippet's `attrs` carry the default's
		 * placement, styling, label, and `onclick`. Spread them on a `<button>` and override
		 * what differs, like the glyph, or leave them out to place the button freely.
		 *
		 * It renders after `children`, so a control in the content takes the initial focus on
		 * open.
		 * @default true
		 */
		close_button?: boolean | Snippet<[attrs: DialogCloseButtonAttrs, dialog: DialogContext]>;
		/**
		 * The surface's content. The close button renders after it as the surface's last child,
		 * so child selectors see the button: the last element of your content isn't
		 * `:last-child`, and `> * + *` matches the button. Scope spacing to a class of your
		 * own, or wrap the content in a single element.
		 */
		children: Snippet<[dialog: DialogContext]>;
	} = $props();

	const dialog = dialog_context.get('DialogContent must be rendered inside a Dialog');
	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	// the default close button's attributes, whose `onclick` closes the dialog; all of them
	// go to a custom `close_button` snippet so it can inherit the corner-anchored
	// button by spreading them. positioning is inline (not a scoped class) so it travels
	// into the consumer's snippet, which carries its own style scope
	const close_button_attrs: DialogCloseButtonAttrs = $derived({
		type: 'button',
		class: 'sized_sm plain icon_button',
		style: 'position: absolute; top: 0; right: 0;',
		onclick: dialog.close,
		// its name alone: a `title` with the same text is read out a second time
		'aria-label': texts.close()
	} satisfies SvelteHTMLElements['button']);
</script>

<!-- The surface is centered by `Dialog`'s `.dialog-wrapper` flex (no wrapper of its own
needed) and is a containing block (`position: relative`) for the close button and any
absolutely-positioned content in `children`. `gutter` is the surface's margin -- the
dismiss zone outside the card, where a press lands on the wrapper and closes the dialog.
`min-width: 0` lets this flex-item surface shrink below its content's intrinsic width, so
content with its own overflow (e.g. `Code`) scrolls instead of forcing the card wider. -->
<div
	{...rest}
	class={[{ pane }, rest.class]}
	style:padding
	style:margin={gutter}
	style:max-width={max_width}
	style:min-width="0"
	style:position="relative"
	{@attach dialog.register_surface}
>
	{@render children(dialog)}
	<!-- rendered after `children` so a content control (or an `autofocus` element)
	takes initial focus on open, not the close button -->
	{#if close_button === true}
		<button {...close_button_attrs}><Svg data={icon_close} /></button>
	{:else if close_button}
		{@render close_button(close_button_attrs, dialog)}
	{/if}
</div>
