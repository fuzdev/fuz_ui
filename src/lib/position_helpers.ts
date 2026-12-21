/**
 * Pure geometry for content placed against an anchor, like a popover or a
 * tooltip: where it sits for a position and alignment, the side and the
 * slide that keep it in view, and the room it has there. Everything is in
 * viewport coordinates and touches no DOM; `place_at_anchor` in
 * `anchor_placement.ts` applies it to elements.
 *
 * It follows CSS anchor positioning where the two overlap
 * (https://drafts.csswg.org/css-anchor-position-1/, the editor's draft):
 * content takes the other side when its own has no room, as with
 * `position-try-fallbacks: flip-block`, and slides along its side to stay in
 * view, which is that draft's default for content that overflows its
 * containing block.
 *
 * @module
 */

import { UnreachableError } from '@fuzdev/fuz_util/error.ts';

/**
 * The sides of an anchor that content can sit on.
 */
export type CardinalPosition = 'left' | 'right' | 'top' | 'bottom';

/**
 * Where content sits against its anchor: on a side, centered over it
 * (`center`), or covering its box (`overlay`).
 */
export type Position = CardinalPosition | 'overlay' | 'center';

/**
 * How content lines up along the side of the anchor it sits on.
 */
export type Alignment = 'start' | 'center' | 'end';

/**
 * A box's edges in viewport coordinates, as `getBoundingClientRect` reports them.
 */
export interface BoxEdges {
	top: number;
	right: number;
	bottom: number;
	left: number;
}

/**
 * How close content comes to the edge of its side, in pixels, before it
 * counts as out of room there. Content sized to the room on its side reaches
 * that edge exactly, give or take the rounding of its measured size, and may
 * have more room on the other side.
 */
const FIT_SLACK = 1;

/**
 * Flips a cardinal position to the opposite side of its anchor when the
 * content, as placed at `position`, is out of room on that side and would fit
 * entirely on the other, keeping the same gap. Content that fits neither
 * side takes the side with more room. Content that fits, and the
 * non-cardinal positions, keep `position`.
 *
 * Out of room means past the edge of `bounds` or reaching it: content
 * limited to the room on its side (see `to_available_size`) never passes
 * that edge, and still belongs on the other side when that one fits it.
 *
 * @param position - where the content was placed
 * @param content - the content's edges at `position`, untransformed
 * @param anchor - the edges of the element the content is positioned against
 * @param bounds - the area the content should stay inside, like the viewport
 */
export const position_flip_to_fit = (
	position: Position,
	content: BoxEdges,
	anchor: BoxEdges,
	bounds: BoxEdges
): Position => {
	switch (position) {
		case 'bottom': {
			if (content.bottom <= bounds.bottom - FIT_SLACK) return position;
			const gap = content.top - anchor.bottom;
			const flipped_top = anchor.top - gap - (content.bottom - content.top);
			return flipped_top >= bounds.top || anchor.top - bounds.top > bounds.bottom - anchor.bottom
				? 'top'
				: position;
		}
		case 'top': {
			if (content.top >= bounds.top + FIT_SLACK) return position;
			const gap = anchor.top - content.bottom;
			const flipped_bottom = anchor.bottom + gap + (content.bottom - content.top);
			return flipped_bottom <= bounds.bottom ||
				bounds.bottom - anchor.bottom > anchor.top - bounds.top
				? 'bottom'
				: position;
		}
		case 'right': {
			if (content.right <= bounds.right - FIT_SLACK) return position;
			const gap = content.left - anchor.right;
			const flipped_left = anchor.left - gap - (content.right - content.left);
			return flipped_left >= bounds.left || anchor.left - bounds.left > bounds.right - anchor.right
				? 'left'
				: position;
		}
		case 'left': {
			if (content.left >= bounds.left + FIT_SLACK) return position;
			const gap = anchor.left - content.right;
			const flipped_right = anchor.right + gap + (content.right - content.left);
			return flipped_right <= bounds.right ||
				bounds.right - anchor.right > anchor.left - bounds.left
				? 'right'
				: position;
		}
		case 'center':
		case 'overlay':
			return position;
		default:
			throw new UnreachableError(position);
	}
};

/**
 * Slides content along the side of the anchor it sits on, just far enough to
 * stay inside `bounds`: sideways for `top` and `bottom`, up or down for
 * `left` and `right`. Content larger than `bounds` on that axis keeps its
 * left or top edge at the bounds', so where it starts stays in view. The
 * non-cardinal positions keep their edges.
 *
 * It never moves content toward or away from the anchor, so the content
 * doesn't come to cover it.
 *
 * @param position - the side of the anchor the content sits on
 * @param edges - the content's edges at `position`
 * @param bounds - the area the content should stay inside, like the viewport
 */
export const edges_slide_to_fit = (
	position: Position,
	edges: BoxEdges,
	bounds: BoxEdges
): BoxEdges => {
	if (position === 'center' || position === 'overlay') return edges;
	const horizontal = position === 'top' || position === 'bottom';
	const start = horizontal ? edges.left : edges.top;
	const end = horizontal ? edges.right : edges.bottom;
	const bounds_start = horizontal ? bounds.left : bounds.top;
	const bounds_end = horizontal ? bounds.right : bounds.bottom;
	// the end first, then the start, so content too large for the bounds keeps its start
	const slid = Math.max(bounds_start, Math.min(start, bounds_end - (end - start)));
	if (slid === start) return edges;
	const delta = slid - start;
	return horizontal
		? { top: edges.top, right: edges.right + delta, bottom: edges.bottom, left: slid }
		: { top: slid, right: edges.right, bottom: edges.bottom + delta, left: edges.left };
};

/**
 * Where content of a size sits against its anchor, in viewport coordinates.
 * A cardinal `position` puts it flush against that side of the anchor, and
 * `align` lines it up along that side. `center` centers it over the anchor
 * and `overlay` gives it the anchor's own box; both ignore `align`, and
 * `overlay` ignores the size too.
 *
 * A gap between the two is the caller's: pass the size of the content with
 * its margins, as `place_at_anchor` does.
 *
 * @param anchor - the edges of the element the content is placed against
 * @param width - the content's width, untransformed
 * @param height - the content's height, untransformed
 * @throws UnreachableError if `position` is not a known `Position` value
 */
export const to_anchored_edges = (
	position: Position,
	align: Alignment,
	anchor: BoxEdges,
	width: number,
	height: number
): BoxEdges => {
	const to_aligned = (anchor_start: number, anchor_end: number, size: number): number =>
		align === 'start'
			? anchor_start
			: align === 'end'
				? anchor_end - size
				: (anchor_start + anchor_end - size) / 2;
	let top: number;
	let left: number;
	switch (position) {
		case 'bottom':
			top = anchor.bottom;
			left = to_aligned(anchor.left, anchor.right, width);
			break;
		case 'top':
			top = anchor.top - height;
			left = to_aligned(anchor.left, anchor.right, width);
			break;
		case 'right':
			left = anchor.right;
			top = to_aligned(anchor.top, anchor.bottom, height);
			break;
		case 'left':
			left = anchor.left - width;
			top = to_aligned(anchor.top, anchor.bottom, height);
			break;
		case 'center':
			top = (anchor.top + anchor.bottom - height) / 2;
			left = (anchor.left + anchor.right - width) / 2;
			break;
		case 'overlay':
			return { top: anchor.top, right: anchor.right, bottom: anchor.bottom, left: anchor.left };
		default:
			throw new UnreachableError(position);
	}
	return { top, right: left + width, bottom: top + height, left };
};

/**
 * Content's place against its anchor: the side it took, and its edges there.
 */
export interface AnchoredPlacement {
	/** The requested position, or its opposite when that one had no room. */
	position: Position;
	/**
	 * The content's edges at `position`, in viewport coordinates, slid along
	 * that side where its alignment would put it out of view.
	 */
	edges: BoxEdges;
}

/**
 * Places content against its anchor so it stays in view: at `position`, or
 * the opposite side when it has no room there (`position_flip_to_fit`), and
 * at `align`, slid along that side as far as it takes to stay inside
 * `bounds` (`edges_slide_to_fit`).
 *
 * @param anchor - the edges of the element the content is placed against
 * @param width - the content's width, untransformed
 * @param height - the content's height, untransformed
 * @param bounds - the area the content should stay inside, like the viewport
 */
export const to_anchored_placement = (
	position: Position,
	align: Alignment,
	anchor: BoxEdges,
	width: number,
	height: number,
	bounds: BoxEdges
): AnchoredPlacement => {
	const requested = to_anchored_edges(position, align, anchor, width, height);
	const fitted_position = position_flip_to_fit(position, requested, anchor, bounds);
	const fitted =
		fitted_position === position
			? requested
			: to_anchored_edges(fitted_position, align, anchor, width, height);
	return {
		position: fitted_position,
		edges: edges_slide_to_fit(fitted_position, fitted, bounds)
	};
};

/**
 * The room content has at `position`: from the anchor's edge on that side to
 * the edge of `bounds`, and the full extent of `bounds` along that side,
 * since content slides to stay inside it. The non-cardinal positions have
 * all of `bounds`. Neither size is negative.
 *
 * For limiting content to what fits, as `place_at_anchor` offers through its
 * custom properties.
 *
 * @param position - the side of the anchor the content sits on
 * @param anchor - the edges of the element the content is placed against
 * @param bounds - the area the content should stay inside, like the viewport
 * @throws UnreachableError if `position` is not a known `Position` value
 */
export const to_available_size = (
	position: Position,
	anchor: BoxEdges,
	bounds: BoxEdges
): { width: number; height: number } => {
	let width = bounds.right - bounds.left;
	let height = bounds.bottom - bounds.top;
	switch (position) {
		case 'bottom':
			height = bounds.bottom - anchor.bottom;
			break;
		case 'top':
			height = anchor.top - bounds.top;
			break;
		case 'right':
			width = bounds.right - anchor.right;
			break;
		case 'left':
			width = anchor.left - bounds.left;
			break;
		case 'center':
		case 'overlay':
			break;
		default:
			throw new UnreachableError(position);
	}
	return { width: Math.max(0, width), height: Math.max(0, height) };
};

/**
 * The part of `box` inside every one of `clips`, or `null` when none of it is.
 * A box that only touches a clip's edge counts as outside it.
 */
export const box_intersect = (box: BoxEdges, clips: ReadonlyArray<BoxEdges>): BoxEdges | null => {
	let { top, right, bottom, left } = box;
	for (const clip of clips) {
		top = Math.max(top, clip.top);
		right = Math.min(right, clip.right);
		bottom = Math.min(bottom, clip.bottom);
		left = Math.max(left, clip.left);
	}
	return bottom > top && right > left ? { top, right, bottom, left } : null;
};
