/**
 * Holds an element against an anchor element, in the top layer.
 *
 * `place_at_anchor` is the placement beneath `Popover` and `TooltipState`.
 * It shows its element as a `popover="manual"`, so it paints over everything
 * else, a modal `<dialog>` included, and no ancestor's `overflow` clips it,
 * then positions it `fixed` against the anchor from the geometry in
 * `position_helpers.ts`. It measures on every frame while attached, so the
 * element follows its anchor through a scroll, a resize, or the page's own
 * layout. It takes the other side when its own has no room, and slides along
 * its side as far as it takes to stay in the viewport.
 *
 * It behaves as CSS anchor positioning does
 * (https://drafts.csswg.org/css-anchor-position-1/, the editor's draft),
 * which is what would replace it:
 *
 * - The element's own `margin` is the space kept around it: the gap between
 *   it and the anchor, and between it and the viewport's edges when it
 *   slides. So a gap is CSS, `margin: var(--space_xs)` or a class.
 * - On the other side, the margins on that axis trade places, as
 *   `flip-block` has them, so a gap declared toward the anchor stays toward
 *   it.
 * - A margin also holds an aligned edge off the anchor's: with `align`
 *   `start`, the element starts its margin in from where the anchor does.
 *
 * The element hangs from the part of the anchor that's in view: an ancestor
 * that clips the anchor (a scrolling list, say) can cover some of it, and
 * once none is left, or the anchor leaves the document, the element is
 * hidden (`visibility`) until some returns.
 *
 * Nothing limits the element's size. The room it has is published on it as
 * `--anchor_available_width` and `--anchor_available_height`, for content
 * that can outgrow the viewport: `max-height:
 * var(--anchor_available_height)` with an `overflow` keeps it in view, on
 * whichever side has the room.
 *
 * The attachment owns the element's `position`, `top`, `right`, `bottom`,
 * `left`, `z-index`, `transform-origin`, and `visibility`, and its `width`
 * and `height` at `overlay`. The rest of the browser's `[popover]` style
 * still applies to the element (a border, padding, `overflow: auto`, the
 * canvas colors): reset what you don't set, as `PopoverButton` and `Tooltip`
 * do for theirs. The top layer doesn't lift inertness, so an element anchored
 * inside a modal `<dialog>` belongs inside it too, or it can't be clicked.
 *
 * Without the Popover API the element stays in the page at `z-index: 10`,
 * placed the same way, where a transformed ancestor would throw off its
 * `fixed` position and a modal `<dialog>` covers it.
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

/**
 * What `place_at_anchor` reads on every frame.
 */
export interface AnchorPlacementOptions {
	/** The element to hold the content against; the content is hidden while there's none. */
	anchor: Element | null | undefined;
	/**
	 * The side of the anchor the content sits on; it takes the opposite side
	 * when this one has no room.
	 * @default 'bottom'
	 */
	position?: Position | undefined;
	/**
	 * How the content lines up along that side; it slides from there as far
	 * as it takes to stay in view.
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

/** Whether `element` is in the top layer. A browser that doesn't know the selectors has none. */
const is_in_top_layer = (element: Element): boolean => {
	try {
		return element.matches(':modal, :popover-open');
	} catch {
		return false;
	}
};

/** The properties that make an element the containing block of all its descendants, unless `none`. */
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
 * Whether an element of `style` is the containing block of the `absolute` and
 * `fixed` descendants it's nearest to, whatever its own `position`: from
 * CSS Transforms, Filter Effects, Containment, and Will Change, the editor's
 * drafts (https://drafts.csswg.org/css-position-3/#def-cb lists where).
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
 * Whether content placed by `place_at_anchor` is hidden because its anchor is
 * out of view or gone, or because what it's inside is. For what acts on the content being shown, like a
 * listener for Escape.
 *
 * @param element - the element `place_at_anchor` is attached to
 */
export const anchored_is_out_of_view = (element: HTMLElement | null | undefined): boolean =>
	!!element && getComputedStyle(element).visibility === 'hidden';

/** A used margin in pixels; `auto` and what jsdom leaves unset count as none. */
const to_pixels = (value: string): number => parseFloat(value) || 0;

/**
 * Creates an attachment that shows its element in the top layer and holds it
 * against an anchor for as long as it's attached.
 *
 * The options are read through a getter on every frame, outside any effect,
 * so reactive state in them repositions the element without rerunning the
 * attachment. Detaching stops the measuring and leaves the element where it
 * is, still shown, so an outro transition plays in place; hiding an element
 * that outlives its placement is the caller's (`hidePopover()`).
 *
 * @param get_options - the anchor and where to sit against it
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
			// `showPopover()` throws on one already shown
			if (!node.matches(':popover-open')) node.showPopover();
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
