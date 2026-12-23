<!--
@component

A button that toggles a `Popover`, whose content transitions in and out by scale. The
content renders only while open, beside the button with no wrapper, so the component is safe
inside a `<p>`.

`children` is the button's content, and `button` replaces the button. Other props go to the
default button, which takes no `onclick`, since `Popover.trigger` swallows its clicks.

The content takes its own width, wrapping at `--distance_md` or the viewport less a margin.
It has none of the browser's `[popover]` style, so `popover_content` brings the surface. A
class in `popover_attrs` overrides each default: a margin class sets the gap from the
button, and content that can outgrow the viewport takes a `max-height` (see
`anchor_placement.ts`).

@example
```svelte
<PopoverButton>
	{#snippet popover_content(popover)}
		<div class="panel p_md">
			<button type="button" onclick={() => popover.hide()}>close</button>
		</div>
	{/snippet}
	open menu
</PopoverButton>
```

@example
```svelte
<PopoverButton position="right" align="start">
	{#snippet popover_content(popover)}
		<form onsubmit={() => popover.hide()}>
			<input name="search" />
			<button type="submit">go</button>
		</form>
	{/snippet}
	{#snippet button(popover)}
		<button type="button" class="icon_button" {@attach popover.trigger}>
			search
		</button>
	{/snippet}
</PopoverButton>
```

@see `ConfirmButton` for a button with a confirm step
-->
<script lang="ts">
	import type { SvelteHTMLElements } from 'svelte/elements';
	import type { Snippet } from 'svelte';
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
		 * A `Popover` you own, to show, hide, or read it from outside. Read once, at creation.
		 * A `position` or `align` here overrides its own while set, and `disabled` here
		 * disables it whatever its own. A setting you write on it that equals its prop is lost
		 * when the prop is unset. Takes the place of the button's HTML `popover` attribute.
		 */
		popover?: Popover | undefined;
		/**
		 * The side of the button the content sits on, by default the `popover`'s own, which is
		 * `'bottom'` unless set.
		 */
		position?: Position | undefined;
		/**
		 * Where the content lines up along that side, by default the `popover`'s own, which is
		 * `'center'` unless set.
		 */
		align?: Alignment | undefined;
		/** Attributes for the content element; `class` adds to its own. */
		popover_attrs?: SvelteHTMLElements['div'] | undefined;
		popover_content: Snippet<[popover: Popover]>;
	} & (
			| {
					children: Snippet<[popover: Popover]>;
					/**
					 * A custom trigger, which attaches `popover.trigger` itself. The other button
					 * props don't reach it.
					 */
					button?: never;
			  }
			| {
					children?: never;
					/**
					 * A custom trigger, which attaches `popover.trigger` itself. The other button
					 * props don't reach it.
					 */
					button: Snippet<[popover: Popover]>;
			  }
		) = $props();

	// svelte-ignore state_referenced_locally
	const popover = popover_prop ?? new Popover();

	/**
	 * Keeps one of the popover's settings at its prop while the prop is set, and at the
	 * popover's own otherwise. It reads the setting too, so it puts the prop back after the
	 * owner writes. A value that isn't the one written here is the owner's.
	 */
	const sync_setting = <K extends 'position' | 'align' | 'disabled'>(
		key: K,
		get_prop: () => Popover[K] | undefined
	): void => {
		let own: Popover[K];
		let written: Popover[K] | undefined;
		$effect.pre(() => {
			const value = get_prop();
			const current = popover[key];
			if (current !== written) own = current;
			written = value;
			popover[key] = value ?? own;
		});
	};

	sync_setting('position', () => position);
	sync_setting('align', () => align);
	// a disabled button can't open it, and closes it if open
	sync_setting('disabled', () => rest.disabled || undefined);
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
