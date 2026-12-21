<script lang="ts">
	/**
	 * Button + popover composition for the common toggle-on-click pattern.
	 *
	 * Composes a `Popover` instance with a `<button>`, a positioned content
	 * area, and scale transitions. It renders the button and, while open, the
	 * content beside it, with no wrapper: the content is in the top layer,
	 * held against the button, so it takes no room in the layout and no
	 * ancestor clips it. It's safe inside a `<p>` (the content renders only
	 * while open, so the parser never meets it). Spreads extra props onto
	 * the button element, which takes no `onclick`: `Popover.trigger`
	 * swallows its clicks.
	 * Pass `popover_content` for the popover body, and either `children` for
	 * simple button content or `button` for a fully custom trigger —
	 * both receive the `Popover` instance.
	 * `position` and `align` default to `Popover`'s: below the trigger,
	 * centered, or above it when that has no room, slid along its side to stay
	 * in view.
	 * The content takes its own width, wrapping at `--distance_md` or the
	 * viewport less a margin, and none of the browser's popover style: its
	 * surface is `popover_content`'s. `popover_attrs` go to the content
	 * element, where a class overrides each default: a margin class sets the
	 * gap from the button, and content that can outgrow the viewport takes
	 * `max-height: var(--anchor_available_height)` with an `overflow` (see
	 * `anchor_placement.ts`).
	 *
	 * @example
	 * ```svelte
	 * <PopoverButton>
	 * 	{#snippet popover_content(popover)}
	 * 		<div class="panel p_md">
	 * 			<button type="button" onclick={() => popover.hide()}>close</button>
	 * 		</div>
	 * 	{/snippet}
	 * 	open menu
	 * </PopoverButton>
	 * ```
	 *
	 * @example
	 * ```svelte
	 * <!-- custom trigger via the `button` snippet -->
	 * <PopoverButton position="right" align="start">
	 * 	{#snippet popover_content(popover)}
	 * 		<form onsubmit={() => popover.hide()}>
	 * 			<input name="search" />
	 * 			<button type="submit">go</button>
	 * 		</form>
	 * 	{/snippet}
	 * 	{#snippet button(popover)}
	 * 		<button type="button" class="icon_button" {@attach popover.trigger}>
	 * 			search
	 * 		</button>
	 * 	{/snippet}
	 * </PopoverButton>
	 * ```
	 *
	 * @see `ConfirmButton` for a higher-level wrapper with confirmation semantics
	 *
	 * @module
	 */

	import type { SvelteHTMLElements } from 'svelte/elements';
	import { untrack, type Snippet } from 'svelte';
	import { scale } from 'svelte/transition';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';

	import { Popover } from './popover.svelte.ts';
	import type { Position, Alignment } from './position_helpers.ts';

	const {
		popover: popover_prop,
		position,
		align,
		popover_attrs,
		popover_content,
		button,
		children,
		...rest
	}: OmitStrict<SvelteHTMLElements['button'], 'children' | 'onclick' | 'popover'> & {
		/**
		 * A `Popover` you own, to show, hide, or read it from outside; read
		 * once, at creation. Its own settings stand except where a prop here
		 * sets one. Takes the place of the button's HTML `popover` attribute.
		 */
		popover?: Popover | undefined;
		position?: Position | undefined;
		align?: Alignment | undefined;
		/** Attributes for the content element; `class` adds to its own. */
		popover_attrs?: SvelteHTMLElements['div'] | undefined;
		popover_content: Snippet<[popover: Popover]>;
	} & (
			| {
					/** The default button's content; this or `button` is required */
					children: Snippet<[popover: Popover]>;
					/** A custom trigger, which attaches `popover.trigger` itself; this or `children` is required */
					button?: never;
			  }
			| {
					/** The default button's content; this or `button` is required */
					children?: never;
					/** A custom trigger, which attaches `popover.trigger` itself; this or `children` is required */
					button: Snippet<[popover: Popover]>;
			  }
		) = $props();

	// svelte-ignore state_referenced_locally
	const popover = popover_prop ?? new Popover();

	// the popover's own settings, which an unset prop falls back to
	const defaults = {
		position: popover.position,
		align: popover.align,
		disabled: popover.disabled
	};

	// the props reach the popover here; the writes are untracked, so what
	// setting `disabled` reads of the popover doesn't rerun it
	$effect.pre(() => {
		const next_position = position ?? defaults.position;
		const next_align = align ?? defaults.align;
		// a disabled button can't open it, and closes it if open
		const next_disabled = !!rest.disabled || defaults.disabled;
		untrack(() => {
			popover.position = next_position;
			popover.align = next_align;
			popover.disabled = next_disabled;
		});
	});
</script>

{#if button}
	{@render button(popover)}
{:else}
	<button type="button" {@attach popover.trigger} {...rest}>
		{@render children?.(popover)}
	</button>
{/if}

{#if popover.visible}
	<div
		{@attach popover.content}
		in:scale={{ duration: 80 }}
		out:scale={{ duration: 200 }}
		{...popover_attrs}
		class={['popover-content', popover_attrs?.class]}
	>
		{@render popover_content(popover)}
	</div>
{/if}

<style>
	/* defaults, in fuz_css's `fuz.components` layer, below `fuz.utilities`, so
		a class in `popover_attrs` (`margin:var(--space_xs)`) still wins. The
		statement first: a layer's place is fixed where its name first appears,
		and this sheet may load before fuz_css's */
	@layer fuz.base, fuz.components, fuz.preferences, fuz.theme, fuz.utilities;
	@layer fuz.components {
		:where(.popover-content) {
			/* the browser's `[popover]` style, undone: `popover_content` brings the surface */
			margin: 0;
			border: none;
			padding: 0;
			overflow: visible;
			color: inherit;
			background: none;
			/* its own width, not what's left of the viewport beside it, where
				text would wrap rather than the content slide along its side */
			width: max-content;
			max-width: min(var(--distance_md), calc(100vw - 2 * var(--space_md)));
		}
	}
</style>
