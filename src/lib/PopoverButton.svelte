<script lang="ts">
	/**
	 * Button + popover composition for the common toggle-on-click pattern.
	 *
	 * Wraps a `Popover` instance with a `<button>`, a positioned content area,
	 * and scale transitions. The container is an inline-flex `<span>`, sized
	 * to the button and safe inside a `<p>` (the content renders only while
	 * open, so the parser never meets it). Spreads extra props onto
	 * the button element, which takes no `onclick`: `Popover.trigger`
	 * swallows its clicks.
	 * Pass `popover_content` for the popover body, and either `children` for
	 * simple button content or `button` for a fully custom trigger —
	 * both receive the `Popover` instance.
	 * `position`, `align`, and `disable_outside_click` default to `Popover`'s:
	 * below the trigger, centered, or above it and aligned to fit when that has no room.
	 * The content takes its own width, wrapping at `--distance_md` or the
	 * viewport less a margin (a class in `popover_attrs` overrides both).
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
	 * <PopoverButton position="right" align="start" disable_outside_click>
	 * 	{#snippet popover_content(popover)}
	 * 		<form onsubmit={() => popover.hide()}>
	 * 			<input name="search" />
	 * 			<button type="submit">go</button>
	 * 		</form>
	 * 	{/snippet}
	 * 	{#snippet button(popover)}
	 * 		<button type="button" class="icon_button" {@attach popover.trigger()}>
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
		disable_outside_click,
		popover_class,
		popover_attrs,
		popover_content,
		popover_container_attrs,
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
		disable_outside_click?: boolean | undefined;
		popover_class?: string | undefined;
		popover_attrs?: SvelteHTMLElements['div'] | undefined;
		popover_content: Snippet<[popover: Popover]>;
		popover_container_attrs?: SvelteHTMLElements['span'] | undefined;
	} & (
			| {
					/** The default button's content; this or `button` is required */
					children: Snippet<[popover: Popover]>;
					/** A custom trigger, which attaches `popover.trigger()` itself; this or `children` is required */
					button?: never;
			  }
			| {
					/** The default button's content; this or `button` is required */
					children?: never;
					/** A custom trigger, which attaches `popover.trigger()` itself; this or `children` is required */
					button: Snippet<[popover: Popover]>;
			  }
		) = $props();

	// svelte-ignore state_referenced_locally
	const popover = popover_prop ?? new Popover();

	// the popover's own settings, which an unset prop falls back to (`update`
	// skips `undefined`, so a prop set back to it would keep its last value)
	const defaults = {
		position: popover.position,
		align: popover.align,
		disable_outside_click: popover.disable_outside_click,
		popover_class: popover.popover_class,
		disabled: popover.disabled
	};

	// the one place these reach the popover, so the trigger and content
	// attachments take no params, a custom `button` snippet's included;
	// untracked so the update's own reads of the popover don't rerun it
	$effect.pre(() => {
		const params = {
			position: position ?? defaults.position,
			align: align ?? defaults.align,
			disable_outside_click: disable_outside_click ?? defaults.disable_outside_click,
			popover_class: popover_class ?? defaults.popover_class,
			// a disabled button can't open it, and closes it if open
			disabled: !!rest.disabled || defaults.disabled
		};
		untrack(() => popover.update(params));
	});
</script>

<span
	{...popover_container_attrs}
	class={['popover-button relative', popover_container_attrs?.class]}
	{@attach popover.container}
>
	{#if button}
		{@render button(popover)}
	{:else}
		<button type="button" {@attach popover.trigger()} {...rest}>
			{@render children?.(popover)}
		</button>
	{/if}

	{#if popover.visible}
		<div
			{@attach popover.content()}
			in:scale={{ duration: 80 }}
			out:scale={{ duration: 200 }}
			{...popover_attrs}
			class={['popover-content', popover_attrs?.class]}
		>
			{@render popover_content(popover)}
		</div>
	{/if}
</span>

<style>
	/* inline, so the container is the button's size and the popover positions
		against the button rather than the row; in fuz_css's `fuz.components`
		layer, below `fuz.utilities`, so a class in `popover_container_attrs`
		(`display:flex`) still sets `display`. The statement first: a layer's
		place is fixed where its name first appears, and this sheet may load
		before fuz_css's */
	@layer fuz.base, fuz.components, fuz.preferences, fuz.theme, fuz.utilities;
	@layer fuz.components {
		:where(.popover-button) {
			display: inline-flex;
		}
		/* its own width, not the button's: an absolute box shrinks to fit the
			containing block, so text would wrap at every word */
		:where(.popover-content) {
			width: max-content;
			max-width: min(var(--distance_md), calc(100vw - 2 * var(--space_md)));
		}
	}
</style>
