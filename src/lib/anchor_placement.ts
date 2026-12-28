/**
 * Holds an element against an anchor element, in the top layer.
 *
 * `place_at_anchor` measures on every frame while attached, so the element follows its
 * anchor through a scroll, a resize, or the page's own layout. The element takes the
 * opposite side when it doesn't fit on the side asked for and the other has more room, and
 * slides along its side to stay in the viewport. The geometry is in `position_helpers.ts`.
 *
 * It's modeled on CSS anchor positioning (https://drafts.csswg.org/css-anchor-position-1/),
 * which could replace it:
 *
 * - The element's own `margin` is its gap from the anchor, and from the viewport's edges
 *   when it slides. Set it in CSS: `margin: var(--space_xs)` or a class.
 * - On the opposite side, the margins of that axis trade places, as `flip-block` has them,
 *   so a gap declared toward the anchor stays toward it.
 * - A margin also insets an aligned edge: with `align` at `start`, the element starts its
 *   margin in from the anchor's start.
 *
 * At `overlay` the element's `width` and `height` are set to those of the anchor's part in
 * view, less the element's margins. Elsewhere nothing limits its height, and its width is
 * the `fit-content` of the browser's `[popover]` style, which wraps text at the viewport's
 * edge. Set `width: max-content` to have it slide instead. The room on its side, less its
 * margins, is set on it as `--anchor_available_width` and `--anchor_available_height`.
 * Content that can outgrow the viewport takes a `max-height` of
 * `var(--anchor_available_height)` with an `overflow`.
 *
 * @module
 */

import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';

import {
	type Position,
	type Alignment,
	type BoxEdges,
	to_anchored_placement,
	to_available_size,
	box_intersect
} from './position_helpers.ts';

/** What `place_at_anchor` reads on every frame. */
export interface AnchorPlacementOptions {
	/**
	 * The element to hold the content against. The content is hidden while there's none, and
	 * while its box has no area, as with `display: contents`.
	 */
	anchor: Element | null | undefined;
	/**
	 * The side of the anchor the content sits on. Content that doesn't fit there takes the
	 * opposite side when that one has more room.
	 * @default 'bottom'
	 */
	position?: Position | undefined;
	/**
	 * How the content lines up along its side of the anchor, before it slides to stay in
	 * view.
	 * @default 'center'
	 */
	align?: Alignment | undefined;
}

/**
 * Where a scale transition should grow from, so the content appears to come
 * out of its anchor: the edge facing it.
 */
const TRANSFORM_ORIGINS: Record<Position, string> = {
	top: 'bottom',
	bottom: 'top',
	left: 'right',
	right: 'left',
	center: 'center',
	overlay: 'center'
};

/** An ancestor that clips its overflow, and on which axes. */
interface ClippingAncestor {
	element: Element;
	clips_x: boolean;
	clips_y: boolean;
}

/** Whether `element` is in the top layer, `false` in a browser that lacks either selector. */
const is_in_top_layer = (element: Element): boolean => {
	try {
		return element.matches(':modal, :popover-open');
	} catch {
		return false;
	}
};

/**
 * The properties that make an element the containing block of its `fixed` and `absolute`
 * descendants, unless `none`.
 */
const CONTAINING_PROPERTIES = [
	'transform',
	'translate',
	'rotate',
	'scale',
	'perspective',
	'filter',
	'backdrop-filter'
];

const will_change = (style: CSSStyleDeclaration): Array<string> =>
	style.getPropertyValue('will-change').split(/,\s*/);

/**
 * Whether an element with this computed `style` is a containing block for its `fixed` and
 * `absolute` descendants whatever its own `position`. CSS Transforms, Filter Effects,
 * Containment, and Will Change each add cases
 * (https://drafts.csswg.org/css-position-3/#def-cb).
 */
const contains_fixed = (style: CSSStyleDeclaration): boolean =>
	CONTAINING_PROPERTIES.some((property) => {
		const value = style.getPropertyValue(property);
		return !!value && value !== 'none';
	}) ||
	style.getPropertyValue('transform-style') === 'preserve-3d' ||
	/paint|layout|strict|content/.test(style.getPropertyValue('contain')) ||
	// these turn containment on without `contain` computing to it
	/auto|hidden/.test(style.getPropertyValue('content-visibility')) ||
	will_change(style).some(
		(property) =>
			property === 'contain' ||
			property === 'content-visibility' ||
			property === 'transform-style' ||
			CONTAINING_PROPERTIES.includes(property)
	);

/**
 * The ancestors of `anchor` that clip it, nearest first: those on its
 * containing block chain. An `absolute` or `fixed` element escapes the
 * ancestors short of its containing block, whatever their `overflow`.
 */
const to_clipping_ancestors = (anchor: Element): Array<ClippingAncestor> => {
	const found: Array<ClippingAncestor> = [];
	if (is_in_top_layer(anchor)) return found;
	let position = getComputedStyle(anchor).position;
	for (
		let element = anchor.parentElement;
		element && element !== document.body && element !== document.documentElement;
		element = element.parentElement
	) {
		const style = getComputedStyle(element);
		// no box, so it neither clips nor contains
		if (style.display === 'contents') continue;
		const on_chain =
			(position !== 'absolute' && position !== 'fixed') ||
			(position === 'absolute' &&
				(style.position !== 'static' || will_change(style).includes('position'))) ||
			contains_fixed(style);
		if (on_chain) {
			// `overflow` doesn't apply to an inline box
			const clips = style.display !== 'inline';
			const clips_x = clips && style.overflowX !== 'visible';
			const clips_y = clips && style.overflowY !== 'visible';
			if (clips_x || clips_y) found.push({ element, clips_x, clips_y });
			position = style.position;
		}
		if (is_in_top_layer(element)) break;
	}
	return found;
};

/** The box a clipping ancestor leaves in view: its padding box, on the axes it clips. */
const to_clip_box = ({ element, clips_x, clips_y }: ClippingAncestor): BoxEdges => {
	const rect = element.getBoundingClientRect();
	const top = rect.top + element.clientTop;
	const left = rect.left + element.clientLeft;
	return {
		top: clips_y ? top : -Infinity,
		bottom: clips_y ? top + element.clientHeight : Infinity,
		left: clips_x ? left : -Infinity,
		right: clips_x ? left + element.clientWidth : Infinity
	};
};

/**
 * Whether content placed by `place_at_anchor` is hidden, because its anchor is out of view or gone,
 * or because something it's inside has `visibility: hidden`. `false` for no element. A key handler
 * checks it, so content nobody sees doesn't take the key.
 *
 * @param element - the element `place_at_anchor` is attached to
 */
export const anchored_is_out_of_view = (element: HTMLElement | null | undefined): boolean =>
	!!element && getComputedStyle(element).visibility === 'hidden';

/** A used margin in pixels; `auto` and what jsdom leaves unset count as none. */
const to_pixels = (value: string): number => parseFloat(value) || 0;

/**
 * Creates an attachment that shows its element in the top layer and holds it against an
 * anchor for as long as it's attached. The module comment describes where the element goes.
 *
 * The element is shown as a popover, `popover="manual"` unless it has the attribute
 * already. It paints over the page, an open modal `<dialog>` included, and no ancestor's
 * `overflow` clips it. It hangs from the part of the anchor in view, and is hidden
 * (`visibility`) while there is none.
 *
 * An element anchored inside a modal `<dialog>` must render inside it too. The dialog makes
 * everything outside it inert, the top layer included, so it couldn't be clicked.
 *
 * The browser's `[popover]` style applies to the element: a border, padding,
 * `overflow: auto`, and the canvas colors. Reset what you don't set, as `PopoverButton` and
 * `Tooltip` do. The attachment owns the inline `position`, `top`, `right`, `bottom`,
 * `left`, `z-index`, `transform-origin`, and `visibility`, and at `overlay` the `width` and
 * `height`.
 *
 * The options are read through a getter on every frame, outside any effect, so reactive
 * state in them moves the element without rerunning the attachment. Detaching stops the
 * measuring and leaves the element where it is, still shown, so an outro transition plays
 * in place. Hiding an element that outlives its placement is the caller's
 * (`hidePopover()`).
 *
 * Without the Popover API the element stays in the page at `z-index: 10`, where a
 * transformed ancestor displaces it and a modal `<dialog>` covers it.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 * 	import {place_at_anchor} from '@fuzdev/fuz_ui/anchor_placement.ts';
 *
 * 	let anchor: HTMLElement | undefined = $state.raw();
 * 	let open = $state.raw(false);
 * </script>
 *
 * <button type="button" bind:this={anchor} onclick={() => (open = !open)}>toggle</button>
 * {#if open}
 * 	<div
 * 		class="pane p_md"
 * 		style:margin="var(--space_xs)"
 * 		{@attach place_at_anchor(() => ({anchor, position: 'right'}))}
 * 	>
 * 		beside the button
 * 	</div>
 * {/if}
 * ```
 */
export const place_at_anchor =
	(get_options: () => AnchorPlacementOptions): Attachment<HTMLElement> =>
	(node) => {
		const style = node.style;
		style.position = 'fixed';
		// the browser's popover style centers it in the viewport, with `inset: 0` and
		// `margin: auto`; with these two insets gone an `auto` margin comes to nothing
		style.right = 'auto';
		style.bottom = 'auto';
		// the fallback without the top layer
		style.zIndex = '10';
		// jsdom and older browsers have no Popover API
		if (node.showPopover && node.isConnected) {
			if (!node.hasAttribute('popover')) node.setAttribute('popover', 'manual');
			// `showPopover()` throws on one already shown. Untracked, or state that a page's
			// `beforetoggle` listener reads would place it again, which can close a `Popover`
			if (!node.matches(':popover-open')) untrack(() => node.showPopover());
		}

		let clipped_anchor: Element | null = null;
		let clipping: Array<ClippingAncestor> = [];
		let sized = false;
		let last_key = '';
		let last_available = '';

		const hide = (): void => {
			if (last_key === 'hidden') return;
			last_key = 'hidden';
			style.visibility = 'hidden';
		};

		const measure = (): void => {
			const { anchor, position = 'bottom', align = 'center' } = get_options();
			if (!anchor?.isConnected) {
				hide();
				return;
			}
			if (anchor !== clipped_anchor) {
				clipped_anchor = anchor;
				clipping = to_clipping_ancestors(anchor);
			}
			// short of any classic scrollbar; jsdom lays nothing out and reports 0
			const viewport_width = document.documentElement.clientWidth || window.innerWidth;
			const viewport_height = document.documentElement.clientHeight || window.innerHeight;
			const viewport: BoxEdges = {
				top: 0,
				right: viewport_width,
				bottom: viewport_height,
				left: 0
			};
			const rect = anchor.getBoundingClientRect();
			// the part of the anchor in view, which the content hangs from
			const visible = box_intersect(
				{ top: rect.top, right: rect.right, bottom: rect.bottom, left: rect.left },
				[viewport, ...clipping.map(to_clip_box)]
			);
			if (!visible) {
				hide();
				return;
			}
			const computed = getComputedStyle(node);
			const margin_top = to_pixels(computed.marginTop);
			const margin_right = to_pixels(computed.marginRight);
			const margin_bottom = to_pixels(computed.marginBottom);
			const margin_left = to_pixels(computed.marginLeft);
			const margin_x = margin_left + margin_right;
			const margin_y = margin_top + margin_bottom;
			// the `offset*` sizes ignore transforms, so a scale transition doesn't skew them
			const width = node.offsetWidth + margin_x;
			const height = node.offsetHeight + margin_y;
			const key = `${visible.top}:${visible.right}:${visible.bottom}:${visible.left}:${width}:${height}:${margin_top}:${margin_right}:${margin_bottom}:${margin_left}:${viewport_width}:${viewport_height}:${position}:${align}`;
			if (key === last_key) return;
			last_key = key;
			// the margin box is what's placed, so the margins are the gaps
			const placement = to_anchored_placement(position, align, visible, width, height, viewport);
			// on the other side the margins of that axis trade places, as CSS's `flip-block`
			// has them, so the one declared toward the anchor stays toward it
			const flipped = placement.position !== position;
			const vertical = placement.position === 'top' || placement.position === 'bottom';
			const inner_top = flipped && vertical ? margin_bottom : margin_top;
			const inner_left = flipped && !vertical ? margin_right : margin_left;
			// `top` and `left` place the element's own margin box, so its margins come back off
			style.top = `${placement.edges.top + inner_top - margin_top}px`;
			style.left = `${placement.edges.left + inner_left - margin_left}px`;
			if (placement.position === 'overlay') {
				sized = true;
				style.width = `${Math.max(0, placement.edges.right - placement.edges.left - margin_x)}px`;
				style.height = `${Math.max(0, placement.edges.bottom - placement.edges.top - margin_y)}px`;
			} else if (sized) {
				sized = false;
				style.removeProperty('width');
				style.removeProperty('height');
			}
			const room = to_available_size(placement.position, visible, viewport);
			const available_width = Math.max(0, room.width - margin_x);
			const available_height = Math.max(0, room.height - margin_y);
			const available = `${available_width}:${available_height}`;
			if (available !== last_available) {
				last_available = available;
				style.setProperty('--anchor_available_width', `${available_width}px`);
				style.setProperty('--anchor_available_height', `${available_height}px`);
			}
			style.transformOrigin = TRANSFORM_ORIGINS[placement.position];
			style.removeProperty('visibility');
		};

		const tick = (): void => {
			measure();
			frame = requestAnimationFrame(tick);
		};
		// the frames are the only reader, so state in the options doesn't rerun the attachment
		untrack(measure);
		let frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	};
