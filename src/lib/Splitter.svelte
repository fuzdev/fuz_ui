<!--
@component

A focusable `separator` between two panes that resizes one of them, after the ARIA window splitter
pattern, except that Enter doesn't collapse the pane. You hold the pane's size: this reports a new
one, and you apply it.

A drag reports each size to `onpreview`, and the one it ends at to `onresize`. Escape cancels the
drag. The arrow keys along the axis move the boundary by 16 pixels, or by 64 with Shift, and Home
and End go to `min` and `max`. With `onreset`, Enter or a double click goes back to your default
size, and a second one restores the size from before. Put the `id` of the pane it sizes in
`aria-controls`, so assistive tech can tell which pane that is.

Put it between the panes, as a child of their flex or grid container, or in a wrapper you place on
the boundary. It fills the container's other axis and takes no room: its grab band lies over the
edge of the pane it doesn't size. For a band with room of its own, clear of that pane's scrollbar
and controls, pass `style="margin: 0"`.

@cssprop --splitter_size - thickness of the grab band, `--space_sm` by default, and `--space_xl3` where the main pointer is a finger
-->
<script lang="ts">
	import { onDestroy } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { swallow } from '@fuzdev/fuz_util/dom.ts';
	import { clamp } from '@fuzdev/fuz_util/maths.ts';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';

	const {
		label,
		size,
		min,
		max,
		pane,
		orientation = 'vertical',
		onresize,
		onpreview,
		onreset,
		...rest
	}: OmitStrict<
		SvelteHTMLElements['div'],
		| 'children'
		| 'role'
		| 'tabindex'
		| 'aria-label'
		| 'aria-orientation'
		| 'aria-valuenow'
		| 'aria-valuemin'
		| 'aria-valuemax'
		| 'onpointerdown'
		| 'onpointermove'
		| 'onpointerup'
		| 'onpointercancel'
		| 'onlostpointercapture'
		| 'ondblclick'
		| 'onkeydown'
		| 'onresize'
	> & {
		/**
		 * The accessible name, which says what it resizes, like "resize the list". It's required
		 * unless `aria-labelledby` has the `id` of the pane's visible title.
		 */
		label?: string;
		/**
		 * The pane's size as rendered, in pixels, which the keys and a drag start from. When CSS
		 * can size the pane, bind its `offsetWidth` or `offsetHeight`. It may follow a drag's
		 * preview.
		 */
		size: number;
		/** The pane's smallest size, in pixels. */
		min: number;
		/** The pane's largest size, in pixels. `min` wins when it's the larger. */
		max: number;
		/**
		 * The side of the separator that the pane it resizes is on: `before` is the left, or the
		 * right in a right-to-left layout, and the top for a `horizontal` one.
		 */
		pane: 'before' | 'after';
		/**
		 * The separator's own orientation, as in ARIA. A `vertical` one is an upright line between
		 * panes side by side, and a `horizontal` one lies between stacked panes.
		 * @default 'vertical'
		 */
		orientation?: 'vertical' | 'horizontal';
		/**
		 * Called with the pane's new size, in whole pixels from `min` to `max`, when a drag ends, a
		 * key moves it, or a second reset restores it. Not called when the size doesn't change.
		 */
		onresize: (size: number) => void;
		/**
		 * Called with each size during a drag, then with `null` as it ends, before `onresize`, or is
		 * cancelled. To resize live, keep the preview apart from the size and lay the pane out at
		 * `preview ?? size`, so a cancelled drag goes back.
		 */
		onpreview?: (size: number | null) => void;
		/**
		 * Called by Enter or a double click to go back to your default size, which can be one that
		 * only your CSS knows. The next one calls `onresize` with the size from before, unless a drag
		 * or a key has moved the boundary since. Without `onreset`, neither does anything.
		 */
		onreset?: () => void;
	} & ({ label: string } | { 'aria-labelledby': string }) = $props();

	// the bounds and every reported size are whole pixels
	const lowest = $derived(Math.ceil(min));
	const highest = $derived(Math.max(lowest, Math.floor(max)));
	const to_size = (value: number): number => clamp(Math.round(value), lowest, highest);

	// how far an arrow key moves the boundary, in pixels, and with Shift
	const KEY_STEP = 16;
	const KEY_STEP_LARGE = 64;

	// how far the pointer goes before a press is a drag, in pixels, so a double click with an
	// unsteady hand isn't one
	const DRAG_THRESHOLD = 3;

	let drag: {
		pointer_id: number;
		start: number;
		start_size: number;
		/** The size previewed, `null` until the pointer passes the threshold. */
		size: number | null;
	} | null = $state.raw(null);

	// the size to restore, from before a reset
	let remembered: number | null = null;

	const vertical = $derived(orientation === 'vertical');

	const to_position = (e: PointerEvent): number => (vertical ? e.clientX : e.clientY);

	/** `1` when the pane grows as the boundary moves right or down, `-1` for left or up. */
	const to_direction = (el: Element): 1 | -1 => {
		const rtl = vertical && getComputedStyle(el).direction === 'rtl';
		return (pane === 'before') === rtl ? -1 : 1;
	};

	const resize = (value: number): void => {
		remembered = null;
		onresize(value);
	};

	const end_drag = (commit: boolean): void => {
		if (!drag) return;
		const { size: previewed, start_size } = drag;
		drag = null;
		if (previewed === null) return;
		onpreview?.(null);
		const dragged = to_size(previewed); // the bounds can change during a drag
		if (commit && dragged !== Math.round(start_size)) resize(dragged);
	};

	// an element removed mid-drag gets no event that would end it
	onDestroy(() => end_drag(false));

	const toggle_reset = (): void => {
		if (!onreset) return;
		const current = Math.round(size);
		const restored = remembered === null ? current : to_size(remembered);
		// the same when the reset changed nothing, and restoring it would pin a default from CSS
		if (restored === current) {
			remembered = current;
			onreset();
		} else {
			resize(restored);
		}
	};

	const onpointerdown = (e: PointerEvent & { currentTarget: HTMLElement }): void => {
		if (e.button !== 0 || drag) return;
		e.preventDefault(); // starts no text selection, and leaves the focus where it is
		e.currentTarget.setPointerCapture(e.pointerId);
		drag = { pointer_id: e.pointerId, start: to_position(e), start_size: size, size: null };
	};

	const onpointermove = (e: PointerEvent & { currentTarget: HTMLElement }): void => {
		if (drag?.pointer_id !== e.pointerId) return;
		// the release went elsewhere, like to a native menu
		if (!(e.buttons & 1)) return end_drag(false);
		const distance = to_position(e) - drag.start;
		if (drag.size === null && Math.abs(distance) < DRAG_THRESHOLD) return;
		const next = to_size(drag.start_size + distance * to_direction(e.currentTarget));
		if (next === drag.size) return;
		drag = { ...drag, size: next };
		onpreview?.(next);
	};

	const onpointerup = (e: PointerEvent): void => {
		if (drag?.pointer_id === e.pointerId) end_drag(true);
	};

	const onpointercancel = (e: PointerEvent): void => {
		if (drag?.pointer_id === e.pointerId) end_drag(false);
	};

	// on the window, since a drag doesn't take the focus, and captured, to keep a dialog open
	const onkeydowncapture = (e: KeyboardEvent): void => {
		if (e.key !== 'Escape') return;
		swallow(e);
		end_drag(false);
	};

	const onkeydown = (e: KeyboardEvent & { currentTarget: HTMLElement }): void => {
		if (drag || e.ctrlKey || e.altKey || e.metaKey) return;
		const [backward, forward] = vertical ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
		let next: number;
		if (e.key === backward || e.key === forward) {
			const step = e.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
			const distance = e.key === forward ? step : -step;
			next = to_size(size + distance * to_direction(e.currentTarget));
		} else if (e.shiftKey) {
			return;
		} else if (e.key === 'Home') {
			next = lowest;
		} else if (e.key === 'End') {
			next = highest;
		} else if (e.key === 'Enter' && onreset) {
			swallow(e);
			if (!e.repeat) toggle_reset();
			return;
		} else {
			return;
		}
		swallow(e);
		if (next !== Math.round(size)) resize(next);
	};
</script>

<svelte:window onkeydowncapture={drag ? onkeydowncapture : undefined} />

<!-- a focusable separator is a widget, which the linter doesn't model -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	{...rest}
	class={[
		'splitter',
		{ 'splitter-horizontal': !vertical, 'pane-after': pane === 'after', dragging: drag },
		rest.class
	]}
	role="separator"
	tabindex="0"
	aria-label={label}
	aria-orientation={orientation}
	aria-valuenow={to_size(drag?.size ?? size)}
	aria-valuemin={lowest}
	aria-valuemax={highest}
	{onpointerdown}
	{onpointermove}
	{onpointerup}
	{onpointercancel}
	onlostpointercapture={onpointercancel}
	ondblclick={toggle_reset}
	{onkeydown}
></div>

<style>
	/* The element is the grab band, so its box is what a touch and a screen reader find. A negative
		margin of its own size gives its room back and lays it over the pane it doesn't size. */
	.splitter {
		--size: var(--splitter_size, var(--space_sm));
		position: relative;
		z-index: 2; /* over the other pane, and what that one puts at 1 */
		flex: none;
		align-self: stretch;
		width: var(--size);
		min-height: 100%; /* `height` would stop the stretch, and be 0 in a container of auto height */
		margin-inline-end: calc(-1 * var(--size));
		cursor: col-resize;
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
		outline: none; /* the line shows the focus */
	}
	.splitter.pane-after {
		margin-inline: calc(-1 * var(--size)) 0;
	}
	.splitter.splitter-horizontal {
		width: 100%;
		height: var(--size);
		min-height: 0;
		margin-inline: 0;
		margin-bottom: calc(-1 * var(--size));
		cursor: row-resize;
	}
	.splitter.splitter-horizontal.pane-after {
		margin-block: calc(-1 * var(--size)) 0;
	}
	@media (pointer: coarse) {
		.splitter {
			--size: var(--splitter_size, var(--space_xl3));
		}
	}

	/* the line on the boundary */
	.splitter::before {
		content: '';
		position: absolute;
		inset-block: 0;
		inset-inline-start: 0;
		width: var(--border_width_3);
		background-color: var(--border_color_50);
		opacity: 0;
		transition: opacity var(--duration_1);
	}
	.splitter.pane-after::before {
		inset-inline: auto 0;
	}
	.splitter.splitter-horizontal::before {
		inset-block: 0 auto;
		inset-inline: 0;
		width: auto;
		height: var(--border_width_3);
	}
	.splitter.splitter-horizontal.pane-after::before {
		inset-block: auto 0;
	}
	.splitter:hover::before,
	.splitter:focus-visible::before,
	.splitter.dragging::before {
		opacity: 1;
	}
	.splitter:focus-visible::before,
	.splitter.dragging::before {
		background-color: var(--outline_color);
	}
	/* forced colors drop the backgrounds but for a system color's */
	@media (forced-colors: active) {
		.splitter::before {
			background-color: CanvasText;
		}
		.splitter:focus-visible::before,
		.splitter.dragging::before {
			background-color: Highlight;
		}
	}
</style>
