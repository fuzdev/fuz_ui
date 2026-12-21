/**
 * Holds an element against an anchor element, in the top layer.
 *
 * `place_at_anchor` is the placement beneath `Popover` and `TooltipState`.
 * It shows its element as a `popover="manual"`, so it paints over everything
 * else, a modal `<dialog>` included, and no ancestor's `overflow` clips it,
 * then positions it `fixed` against the anchor from the geometry in
 * `position_helpers.ts`. It measures on every frame while attached, so the
 * element follows its anchor through a scroll, a resize, or the page's own
 * layout, and it takes the other side or another alignment when its own would
 * put it past the viewport. Where no alignment fits, as with wide content on
 * a narrow screen, it slides along its side to stay in view.
 *
 * The element hangs from the part of the anchor that's in view: an ancestor
 * that clips the anchor (a scrolling list, say) can cover some of it, and
 * once none is left, or the anchor leaves the document, the element is
 * hidden (`visibility`) until some returns.
 *
 * The attachment owns the element's `position`, `top`, `right`, `bottom`,
 * `left`, `margin`, `z-index`, `transform-origin`, and `visibility`, and its
 * `width` and `height` at `overlay`. The rest of the browser's `[popover]`
 * style still applies to the element (a border, padding, `overflow: auto`, the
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
 * 		{@attach place_at_anchor(() => ({anchor, position: 'right', offset: 'var(--space_xs)'}))}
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
	 * How the content lines up along that side; it takes another alignment
	 * when this one would push it out of view, and slides into view when none
	 * fits.
	 * @default 'center'
	 */
	align?: Alignment | undefined;
	/**
	 * The gap between the anchor and the content, a CSS length.
	 * @default '0'
	 */
	offset?: string | undefined;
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

/**
 * Whether `element`'s ancestors past it can't clip it: it's `fixed`, or in
 * the top layer. A browser that doesn't know the selectors has no top layer.
 */
const escapes_ancestors = (element: Element, position: string): boolean => {
	if (position === 'fixed') return true;
	try {
		return element.matches(':modal, :popover-open');
	} catch {
		return false;
	}
};

/** The ancestors of `anchor` that clip it, nearest first. */
const to_clipping_ancestors = (anchor: Element): Array<ClippingAncestor> => {
	const found: Array<ClippingAncestor> = [];
	if (escapes_ancestors(anchor, getComputedStyle(anchor).position)) return found;
	for (
		let element = anchor.parentElement;
		element && element !== document.body && element !== document.documentElement;
		element = element.parentElement
	) {
		const style = getComputedStyle(element);
		const clips_x = style.overflowX !== 'visible';
		const clips_y = style.overflowY !== 'visible';
		if (clips_x || clips_y) found.push({ element, clips_x, clips_y });
		if (escapes_ancestors(element, style.position)) break;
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
		// the browser's popover style centers it in the viewport with `inset: 0` and `margin: auto`
		style.margin = '0';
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
		let offset_text: string | undefined;
		let offset_pixels = 0;
		let sized = false;
		let last_key = '';

		/** Resolves the offset, a CSS length, through a property that computes to pixels. */
		const to_offset_pixels = (offset: string): number => {
			if (offset === offset_text) return offset_pixels;
			offset_text = offset;
			if (offset === '0') {
				offset_pixels = 0;
			} else {
				style.marginTop = offset;
				offset_pixels = parseFloat(getComputedStyle(node).marginTop) || 0;
				style.marginTop = '0';
			}
			return offset_pixels;
		};

		const hide = (): void => {
			if (last_key === 'hidden') return;
			last_key = 'hidden';
			style.visibility = 'hidden';
		};

		const measure = (): void => {
			const { anchor, position = 'bottom', align = 'center', offset = '0' } = get_options();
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
			// the `offset*` sizes ignore transforms, so a scale transition doesn't skew them
			const width = node.offsetWidth;
			const height = node.offsetHeight;
			const key = `${visible.top}:${visible.right}:${visible.bottom}:${visible.left}:${width}:${height}:${viewport_width}:${viewport_height}:${position}:${align}:${offset}`;
			if (key === last_key) return;
			last_key = key;
			const placement = to_anchored_placement(
				position,
				align,
				visible,
				width,
				height,
				to_offset_pixels(offset),
				viewport
			);
			style.top = `${placement.edges.top}px`;
			style.left = `${placement.edges.left}px`;
			if (placement.position === 'overlay') {
				sized = true;
				style.width = `${placement.edges.right - placement.edges.left}px`;
				style.height = `${placement.edges.bottom - placement.edges.top}px`;
			} else if (sized) {
				sized = false;
				style.removeProperty('width');
				style.removeProperty('height');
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
