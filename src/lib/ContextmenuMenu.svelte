<!--
@component

The menu surface shared by `ContextmenuRoot` and `ContextmenuRootForSafariCompatibility`. It
owns what happens while the menu is open: positioning, the focus, keyboard navigation, dismissal
on outside presses, the top layer, and entry rendering. The roots own gesture detection, which
is how the menu opens.

@cssprop --contextmenu_z_index - stacking order of the menu in browsers without the Popover API
@cssprop --contextmenu_border_width - width of the menu's border
@cssprop --contextmenu_border_style - style of the menu's border
@cssprop --contextmenu_border_color - color of the menu's border
@cssprop --contextmenu_border_radius - corner radius of the menu
-->
<script module lang="ts">
	// The default entry snippets are shared by `ContextmenuRoot.svelte`
	// and `ContextmenuRootForSafariCompatibility.svelte`.
	export { link_entry_default, text_entry_default, copy_entry_default, separator_entry_default };
</script>

<script lang="ts">
	import { swallow } from '@fuzdev/fuz_util/dom.ts';
	import { untrack, type ComponentProps, type Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';

	import {
		contextmenu_dimensions_context,
		type ContextmenuState
	} from './contextmenu_state.svelte.ts';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';
	import ContextmenuCopyEntry from './ContextmenuCopyEntry.svelte';
	import ContextmenuLinkEntry from './ContextmenuLinkEntry.svelte';
	import ContextmenuTextEntry from './ContextmenuTextEntry.svelte';
	import ContextmenuSeparator from './ContextmenuSeparator.svelte';
	import {
		contextmenu_create_keyboard_handlers,
		contextmenu_create_keydown_handler,
		contextmenu_create_mousedown_handler,
		contextmenu_calculate_constrained_x,
		contextmenu_calculate_constrained_y,
		contextmenu_popover_attachment,
		type ContextmenuOpenGuard
	} from './contextmenu_helpers.ts';

	let {
		contextmenu,
		open_guard,
		link_entry,
		text_entry,
		copy_entry,
		separator_entry,
		el = $bindable()
	}: {
		contextmenu: ContextmenuState;
		/** The root's guard, which the root arms when a gesture opens the menu. */
		open_guard: ContextmenuOpenGuard;
		/** Snippet for rendering link entries, or `null` to disable them. */
		link_entry: Snippet<[ComponentProps<typeof ContextmenuLinkEntry>]> | null;
		/** Snippet for rendering text entries, or `null` to disable them. */
		text_entry: Snippet<[ComponentProps<typeof ContextmenuTextEntry>]> | null;
		/** Snippet for rendering the entries that copy text, or `null` to disable them. */
		copy_entry: Snippet<[ComponentProps<typeof ContextmenuCopyEntry>]> | null;
		/** Snippet for rendering separator entries, or `null` to disable them. */
		separator_entry: Snippet<[ComponentProps<typeof ContextmenuSeparator>]> | null;
		/** The menu element while opened, bound by the roots for their gesture handlers. */
		el?: HTMLElement;
	} = $props();

	const { layout } = $derived(contextmenu);

	const dimensions = contextmenu_dimensions_context.set();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const x = $derived(
		contextmenu_calculate_constrained_x(contextmenu.x, dimensions.width, layout.width)
	);
	const y = $derived(
		contextmenu_calculate_constrained_y(contextmenu.y, dimensions.height, layout.height)
	);

	// Closes the contextmenu on presses outside of it.
	const mousedown = $derived(
		contextmenu_create_mousedown_handler(contextmenu, () => el, open_guard)
	);

	const keyboard_handlers = $derived(contextmenu_create_keyboard_handlers(contextmenu));
	const keydown = $derived(contextmenu_create_keydown_handler(keyboard_handlers));

	// Whether the last input was a key and not a press, so a menu that opens now was opened from
	// the keyboard. A `contextmenu` event doesn't say: browsers differ in the fields of one that a
	// key fired. A held key's repeats don't count, since a press can come while one is down.
	let last_input_was_key = false;

	/** Whether `target` is in the open menu of another root, which handles its own keys. */
	const is_in_another_menu = (target: EventTarget | null): boolean => {
		const menu_el = target instanceof Element ? target.closest('.contextmenu') : null;
		return !!menu_el && menu_el !== el;
	};

	/** Takes the focus as the menu opens, on its first item when the keyboard opened it. */
	const focus_on_open: Attachment<HTMLElement> = (el) => {
		const cleanup = contextmenu.focus_menu(el);
		untrack(() => {
			if (last_input_was_key && !contextmenu.selections.length) contextmenu.select_first();
		});
		return cleanup;
	};
</script>

<!-- the keys in the capture phase, so an open menu takes them ahead of what it opened over: Escape
	leaves a popover, a tooltip, or an overlay alone until the menu has closed -->
<svelte:window
	onmousedown={!contextmenu.opened ? undefined : mousedown}
	onkeydowncapture={(e) => {
		if (!e.repeat) last_input_was_key = true;
		if (contextmenu.opened && !is_in_another_menu(e.target)) keydown(e);
	}}
	onpointerdowncapture={() => {
		last_input_was_key = false;
		open_guard.track_pointerdown();
	}}
	onmouseupcapture={(e) => open_guard.track_mouseup(e)}
/>

{#if !contextmenu.has_custom_layout}
	<div
		class="contextmenu-layout"
		bind:clientWidth={layout.width}
		bind:clientHeight={layout.height}
		aria-hidden="true"
	></div>
{/if}

<!-- TODO animate the contextmenu as it appears somehow, maybe a subtle highlight -->
{#if contextmenu.opened}
	<!-- Keyed on `params` (a fresh array every open) so reopening while open - which swaps
	`params` without toggling `opened` - remounts the menu: entries register fresh state and
	the popover attachment re-resolves its host (e.g. a modal dialog opened since the first
	open). -->
	{#key contextmenu.params}
		<ul
			class="contextmenu unstyled pane"
			role="menu"
			aria-label={texts.contextmenu()}
			tabindex="-1"
			popover="manual"
			{@attach contextmenu_popover_attachment(contextmenu)}
			{@attach focus_on_open}
			bind:this={el}
			bind:offsetWidth={dimensions.width}
			bind:offsetHeight={dimensions.height}
			style:transform="translate3d({x}px, {y}px, 0)"
			onclickcapture={(e) => {
				// blocks a click synthesized from the touch gesture that opened the menu,
				// which would activate the first item (iOS can synthesize it even when
				// the release was swallowed)
				if (open_guard.consume_blocked_click()) swallow(e);
			}}
		>
			<!-- TODO maybe this should be generic? -->
			<!-- Index-keyed deliberately: `params` is immutable for the life of the key block
			above, and identity keys would collide when the same snippet registers on nested
			elements. -->
			{#each contextmenu.params as p, i (i)}
				{#if typeof p === 'function'}
					{@render p()}
				{:else if p.snippet === 'link'}
					{@render link_entry?.(p.props)}
				{:else if p.snippet === 'text'}
					{@render text_entry?.(p.props)}
				{:else if p.snippet === 'copy'}
					{@render copy_entry?.({
						...p.props,
						label: texts.contextmenu_copy_text(),
						show_preview: false
					})}
				{:else if p.snippet === 'separator'}
					{@render separator_entry?.(p.props)}
				{/if}
			{/each}
		</ul>
	{/key}
{/if}

{#snippet link_entry_default(props: ComponentProps<typeof ContextmenuLinkEntry>)}
	<ContextmenuLinkEntry {...props} />
{/snippet}

{#snippet text_entry_default(props: ComponentProps<typeof ContextmenuTextEntry>)}
	<ContextmenuTextEntry {...props} />
{/snippet}

{#snippet copy_entry_default(props: ComponentProps<typeof ContextmenuCopyEntry>)}
	<ContextmenuCopyEntry {...props} />
{/snippet}

{#snippet separator_entry_default(props: ComponentProps<typeof ContextmenuSeparator>)}
	<ContextmenuSeparator {...props} />
{/snippet}

<style>
	.contextmenu {
		--icon_size: var(--icon_size_xs);
		/* TODO maybe make this responsive or a max of the page width
		minus some space to tap items covered by the menu on the side,
		or consider a totally different design for small screens (more dialog-like)  */
		--contextmenu_width: 320px;
		position: fixed;
		left: 0;
		top: 0;
		/* the z-index is the fallback for browsers without the Popover API,
		where the menu can't layer over modal dialogs */
		z-index: var(--contextmenu_z_index, 200);
		max-width: var(--contextmenu_width);
		width: 100%;
		/* reset the UA `[popover]` styles; positioning stays transform-based */
		right: auto;
		bottom: auto;
		margin: 0;
		padding: 0;
		color: inherit;
		/* the UA popover style sets `overflow: auto`, which would clip submenu flyouts */
		overflow: visible;
		/* Re-enable callouts on the menu itself to allow the native contextmenu (for dev
		   tools). Only meaningful under
		   `ContextmenuRootForSafariCompatibility`'s `body.contextmenu-pending` blocking -
		   inert under `ContextmenuRoot`, whose menu no gesture opens on iOS Safari. */
		-webkit-touch-callout: initial !important;
		/* the selected item shows where the focus is */
		outline: none;
	}
	/* forced colors drop the selected item's fill, and fuz_css outlines it there instead */
	@media not (forced-colors: active) {
		.contextmenu :global(.menuitem:focus-visible) {
			outline: none;
		}
	}
	/* sync with `ContextmenuSubmenu`'s pane */
	.contextmenu {
		border: var(--contextmenu_border_width, var(--border_width))
			var(--contextmenu_border_style, var(--border_style))
			var(--contextmenu_border_color, var(--border_color));
		border-radius: var(--contextmenu_border_radius, var(--border_radius_xs));
	}

	/* TODO better way to do this? */
	.contextmenu-layout {
		z-index: -200;
		position: fixed;
		inset: 0;
	}
</style>
