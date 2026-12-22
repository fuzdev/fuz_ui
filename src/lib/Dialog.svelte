<!--
@component

A native `<dialog>` opened with `showModal()`. It's in the top layer, so no ancestor's
stacking or overflow applies and it needs no `Teleport`. While it's open the rest of the
page is inert. Escape closes it, and a close by the user returns the focus to the element
that had it. The dim background is the native `::backdrop`.

The dialog fills the viewport and scrolls, and its content surface is yours. Put a
`DialogContent` in `children` for the default card, or render your own surface (see
`content_selector`).

@cssprop --backdrop_color - color of the overlay behind the dialog's content, fuz_css's global token by default
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { SvelteSet } from 'svelte/reactivity';
	import { swallow } from '@fuzdev/fuz_util/dom.ts';

	import { dialog_context, type DialogContext, type DialogAlign } from './dialog.ts';

	const {
		show = true,
		align = 'center',
		dismissable = true,
		content_selector = '.pane',
		onbeforeclose,
		onclose,
		children,
		...rest
	}: Omit<SvelteHTMLElements['dialog'], 'children' | 'onclose'> & {
		/**
		 * Whether the dialog is open. The default suits `{#if opened}<Dialog>…</Dialog>{/if}`,
		 * where mounting opens it. Pass `show={opened}` to leave out the `{#if}`. Setting it to
		 * `false`, like unmounting, closes the dialog without calling `onbeforeclose` or
		 * `onclose`, and the focus may not return to the element that had it.
		 * @default true
		 */
		show?: boolean;
		/**
		 * How the content is aligned in the viewport. `center` centers it vertically. `top`
		 * aligns it to the top, so it grows downward and doesn't shift when its height changes.
		 * @default 'center'
		 */
		align?: DialogAlign;
		/**
		 * Whether a press outside the content (see `content_selector`) closes the dialog.
		 * Escape closes it regardless of this.
		 * @default true
		 */
		dismissable?: boolean;
		/**
		 * The selector for a content surface you render in `children` yourself. A press inside
		 * a match doesn't dismiss the dialog. With no match, a press anywhere does, so match
		 * your surface's outermost element. `DialogContent` registers its own surface and needs
		 * none.
		 *
		 * An ancestor of the dialog that matches counts too: with the default, a press outside
		 * doesn't dismiss a `Dialog` rendered inside a `.pane`.
		 * @default '.pane'
		 */
		content_selector?: string;
		/**
		 * Called before a close by Escape, a press outside, or `DialogContext.close`. Return
		 * `false` to keep the dialog open, like to confirm discarding unsaved changes. A second
		 * Escape with no click or key press between closes it anyway, without calling `onclose`.
		 */
		onbeforeclose?: () => boolean | void;
		/**
		 * Called when Escape, a press outside, or `DialogContext.close` closes the dialog. Sync
		 * your own state here: `onclose={() => (opened = false)}`.
		 *
		 * A close by the browser itself, like the submit of a `<form method="dialog">`, doesn't
		 * call it, which leaves `show` at `true` over a closed dialog.
		 */
		onclose?: () => void;
		children: Snippet<[dialog: DialogContext]>;
	} = $props();

	let dialog_el: HTMLDialogElement | undefined;

	// Guards against a single dismissal firing `onclose` twice. Reset on mount.
	let closing = false;

	// Closes the native dialog (which restores focus to the trigger) and notifies
	// the consumer to unmount us. Closing here, while still mounted and connected,
	// is what makes focus restoration work -- closing on unmount would run on a
	// detached node, which may not restore focus.
	const request_close = () => {
		if (closing) return;
		// let the consumer veto a user-initiated dismissal (e.g. confirm unsaved changes)
		if (onbeforeclose?.() === false) return;
		closing = true;
		dialog_el?.close();
		onclose?.();
	};

	// The `close` passed to children also swallows the triggering event.
	const close = (e?: Event) => {
		if (e) swallow(e);
		request_close();
	};

	// Content surfaces (e.g. `DialogContent`) register here so a press inside one
	// isn't an outside-dismiss. Identity-based, so it works regardless of classes;
	// `content_selector` stays the fallback for surfaces rendered in `children`.
	const surfaces = new SvelteSet<Element>();
	const register_surface = (element: Element): (() => void) => {
		surfaces.add(element);
		return () => {
			surfaces.delete(element);
		};
	};

	// The context is both passed to `children` and set for descendants (e.g.
	// `DialogContent`), so either path can close the dialog.
	const context: DialogContext = { close, register_surface };
	dialog_context.set(context);

	const setup_dialog = (el: HTMLDialogElement) => {
		dialog_el = el;
		closing = false;
		// Esc (and any platform close request) fires `cancel`. We swallow it and
		// close the dialog ourselves (above, while connected) so focus is restored,
		// and so the consumer's state stays in sync and we unmount.
		const oncancel = (e: Event) => {
			swallow(e);
			request_close();
		};
		el.addEventListener('cancel', oncancel);
		if (!el.open) el.showModal();
		return () => {
			el.removeEventListener('cancel', oncancel);
			dialog_el = undefined;
			// fallback for programmatic unmount (e.g. `show` set false directly)
			if (el.open) el.close();
		};
	};
</script>

{#if show}
	<dialog
		{...rest}
		class={['dialog', rest.class, { 'align-top': align === 'top' }]}
		{@attach setup_dialog}
	>
		<div
			class="dialog-wrapper"
			role="none"
			onmousedown={(e) => {
				if (!dismissable) return;
				const target = e.target as Element;
				// inside a registered surface (e.g. DialogContent) -> not an outside dismiss
				for (const surface of surfaces) {
					if (surface.contains(target)) return;
				}
				// fallback for surfaces rendered in `children`: match `content_selector`
				if (content_selector && target.closest(content_selector)) return;
				close(e);
			}}
		>
			{@render children(context)}
		</div>
	</dialog>
{/if}

<style>
	.dialog {
		--pane_shadow: var(--shadow_bottom_xl)
			color-mix(
				in oklab,
				var(--shadow_color, var(--shadow_color_umbra)) var(--shadow_alpha_70),
				transparent
			);
		/* reset the user-agent dialog styles; we render a full-viewport overlay */
		max-width: none;
		max-height: none;
		/* width/height are needed despite `inset: 0` to make the dialog element fill the viewport */
		width: 100%;
		height: 100%;
		margin: 0;
		padding: 0;
		border: none;
		background: transparent;
		color: inherit;
		position: fixed;
		inset: 0;
		overflow: auto;
		overscroll-behavior: contain;
	}
	/* the native backdrop is the dim background; fade it in on open. It reads
		fuz_css's `--backdrop_color` like a plain dialog's does, then its default
		`--darken_60` for a variable set without it. Older browsers don't let
		::backdrop inherit custom properties from the page, so the last fallback
		is that value as a literal */
	.dialog::backdrop {
		background-color: var(--backdrop_color, var(--darken_60, #000000a6));
		transition: background-color var(--duration_2) ease;
	}
	@starting-style {
		.dialog::backdrop {
			background-color: transparent;
		}
	}

	/* Lock background scroll while a modal dialog is open. `scrollbar-gutter`
	reserves the scrollbar space so toggling the lock doesn't shift the layout. */
	:global(html:has(dialog.dialog[open])) {
		overflow: hidden;
		scrollbar-gutter: stable;
	}

	/* `min-height: 100%` (not `height`) makes tall content overflow downward only: the
	wrapper grows to its content, so the centered top stays reachable in the dialog's
	scroll. A fixed-height centering box would strand the top above the scroll origin. */
	.dialog-wrapper {
		min-height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.align-top .dialog-wrapper {
		align-items: start;
	}
</style>
