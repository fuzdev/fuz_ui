<!--
@component

A native `<dialog>` opened with `showModal()`. It's in the top layer, so no ancestor's
stacking or overflow applies and it needs no `Teleport`. While it's open the rest of the
page is inert. Escape closes it, and closing it returns the focus to the element that had
it. The dim background is the native `::backdrop`.

The dialog fills the viewport and scrolls, and its content surface is yours. Put a
`DialogContent` in `children` for the default card, or render your own surface (see
`content_selector`).

@cssprop --backdrop_color - color of the overlay behind the dialog's content, fuz_css's global token by default
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { on } from 'svelte/events';
	import { SvelteSet } from 'svelte/reactivity';
	import { swallow } from '@fuzdev/fuz_util/dom.ts';

	import { dialog_context, type DialogContext, type DialogAlign } from './dialog.ts';
	import { focus_is_in_or_lost } from './top_layer.ts';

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
		 * `onclose`. The focus returns to the element that had it, unless it has already moved
		 * out of the dialog.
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
		 * @default '.pane'
		 */
		content_selector?: string;
		/**
		 * Called before a close by Escape, a press outside, or `DialogContext.close`. Return
		 * `false` to keep the dialog open, like to confirm discarding unsaved changes.
		 *
		 * The browser limits how often a page can refuse a close request that comes some other
		 * way, like Android's back gesture, or an Escape whose propagation the content stopped.
		 * Past that the dialog closes anyway, and `onclose` is called.
		 */
		onbeforeclose?: () => boolean | void;
		/**
		 * Called when Escape, a press outside, or `DialogContext.close` closes the dialog. Sync
		 * your own state here: `onclose={() => (opened = false)}`.
		 *
		 * A close by the browser itself, like the submit of a `<form method="dialog">`, calls it
		 * too, without `onbeforeclose`.
		 */
		onclose?: () => void;
		children: Snippet<[dialog: DialogContext]>;
	} = $props();

	let dialog_el: HTMLDialogElement | undefined;

	// Guards against a single dismissal firing `onclose` twice. Reset on mount.
	let closing = false;

	// Closes the native dialog while it's connected, so the browser returns the focus to
	// the trigger, then notifies the consumer to unmount us.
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

	// What takes Escape ahead of a dialog it opened over: a modal, a non-modal dialog whose
	// `closedby` lets Escape close it, a popover that isn't `manual`, and a `<select>`'s
	// picker. In `:is()` so a browser that lacks one of the selectors skips it instead of
	// throwing.
	const escape_layer_selector =
		':is(:modal, dialog[open]:is([closedby="any" i], [closedby="closerequest" i]), [popover]:not([popover="manual" i]):popover-open, select:open)';

	const setup_dialog = (el: HTMLDialogElement) => {
		dialog_el = el;
		closing = false;
		// Esc (and any platform close request) fires `cancel`. We swallow it and
		// close the dialog ourselves (above, while connected) so focus is restored,
		// and so the consumer's state stays in sync and we unmount. A file input in the
		// content fires a `cancel` that bubbles here when its picker is canceled.
		const oncancel = (e: Event) => {
			if (e.target !== el) return;
			swallow(e);
			request_close();
		};
		// The browser closed it, as for a `<form method="dialog">` or a `cancel` it didn't let us
		// refuse. Our own closes have set `closing`.
		const onclose_native = (e: Event) => {
			if (e.target !== el || closing) return;
			closing = true;
			onclose?.();
		};
		const layers_below = new Set(document.querySelectorAll(escape_layer_selector));
		// A veto takes the key itself, since the browser makes `cancel` non-cancelable once the
		// page has refused too often. Without `onbeforeclose` Escape stays the browser's, which
		// in Chromium clears a search field first. It listens on the window so the content can
		// prevent the key before it.
		const onkeydown = (e: KeyboardEvent) => {
			if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing || !onbeforeclose) return;
			if (el.closedBy === 'none') return;
			for (const layer of document.querySelectorAll(escape_layer_selector)) {
				if (layer !== el && !layers_below.has(layer)) return;
			}
			// one in an open shadow root, which the query misses, shows in the path when it has the focus
			const path = e.composedPath();
			const inner = path.slice(0, path.indexOf(el));
			if (
				inner.some(
					(t) => t instanceof Element && !layers_below.has(t) && t.matches(escape_layer_selector)
				)
			) {
				return;
			}
			e.preventDefault();
			request_close();
		};
		el.addEventListener('cancel', oncancel);
		el.addEventListener('close', onclose_native);
		const off_keydown = on(window, 'keydown', onkeydown);
		let opener = document.activeElement as (Element & HTMLOrSVGElement) | null;
		// a shadow host can't always take the focus back for the element inside it
		while (opener?.shadowRoot?.activeElement) {
			opener = opener.shadowRoot.activeElement as Element & HTMLOrSVGElement;
		}
		if (!el.open) el.showModal();
		return () => {
			el.removeEventListener('cancel', oncancel);
			el.removeEventListener('close', onclose_native);
			off_keydown();
			dialog_el = undefined;
			if (!el.open) return;
			// closed by `show` or an unmount: the dialog is out of the document by now, and
			// not every browser returns the focus from there
			el.close();
			if (focus_is_in_or_lost(el)) opener?.focus({ preventScroll: true });
		};
	};
</script>

{#if show}
	<dialog
		{...rest}
		class={['dialog', { 'align-top': align === 'top' }, rest.class]}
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
				// inside the dialog, not around it
				if (content_selector && dialog_el?.contains(target.closest(content_selector))) return;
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
