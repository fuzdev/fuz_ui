/**
 * CSS position calculation helpers for popovers and floating UI elements.
 *
 * @module
 */

import { UnreachableError } from '@fuzdev/fuz_util/error.ts';

/**
 * Basic position options for UI elements (cardinal directions).
 */
export type CardinalPosition = 'left' | 'right' | 'top' | 'bottom';

/**
 * Extended position options including overlay and center.
 */
export type Position = CardinalPosition | 'overlay' | 'center';

/**
 * Alignment options for positioned elements.
 */
export type Alignment = 'start' | 'center' | 'end';

/**
 * Generates CSS positioning styles for UI elements.
 *
 * @param offset - distance from the position (CSS value)
 * @throws UnreachableError if `position` is not a known `Position` value
 */
export const generate_position_styles = (
	position: Position = 'center',
	align: Alignment = 'center',
	offset = '0'
): Record<string, string> => {
	const styles: Record<string, string> = {
		position: 'absolute',
		'z-index': '10'
	};

	// Check if there's an offset to apply
	const has_offset = offset !== '0';

	// Set transform-origin based on position for proper animation direction
	switch (position) {
		case 'left':
			styles.right = has_offset ? `calc(100% + ${offset})` : '100%';
			styles.left = 'auto';
			styles.transform = '';
			styles.top = align === 'center' ? '50%' : align === 'start' ? '0' : 'auto';
			styles.bottom = align === 'end' ? '0' : 'auto';
			styles['transform-origin'] = 'right';
			if (align === 'center') styles.transform = 'translateY(-50%)';
			break;
		case 'right':
			styles.left = has_offset ? `calc(100% + ${offset})` : '100%';
			styles.right = 'auto';
			styles.transform = '';
			styles.top = align === 'center' ? '50%' : align === 'start' ? '0' : 'auto';
			styles.bottom = align === 'end' ? '0' : 'auto';
			styles['transform-origin'] = 'left';
			if (align === 'center') styles.transform = 'translateY(-50%)';
			break;
		case 'top':
			styles.bottom = has_offset ? `calc(100% + ${offset})` : '100%';
			styles.top = 'auto';
			styles.transform = '';
			styles.left = align === 'center' ? '50%' : align === 'start' ? '0' : 'auto';
			styles.right = align === 'end' ? '0' : 'auto';
			styles['transform-origin'] = 'bottom';
			if (align === 'center') styles.transform = 'translateX(-50%)';
			break;
		case 'bottom':
			styles.top = has_offset ? `calc(100% + ${offset})` : '100%';
			styles.bottom = 'auto';
			styles.transform = '';
			styles.left = align === 'center' ? '50%' : align === 'start' ? '0' : 'auto';
			styles.right = align === 'end' ? '0' : 'auto';
			styles['transform-origin'] = 'top';
			if (align === 'center') styles.transform = 'translateX(-50%)';
			break;
		case 'center':
			styles.top = '50%';
			styles.left = '50%';
			styles.transform = 'translate(-50%, -50%)';
			styles['transform-origin'] = 'center';
			break;
		case 'overlay':
			styles.top = '0';
			styles.left = '0';
			styles.width = '100%';
			styles.height = '100%';
			styles['transform-origin'] = 'center';
			break;
		default:
			throw new UnreachableError(position);
	}

	return styles;
};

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
 * Flips a cardinal position to the opposite side of its anchor when the
 * content, as placed at `position`, overflows `bounds` on that side and
 * would fit entirely on the other, keeping the same gap. Content that fits
 * neither side takes the side with more room. Content that fits, and the
 * non-cardinal positions, keep `position`.
 *
 * @param position - where the content was placed
 * @param content - the content's edges at `position`, untransformed
 * @param anchor - the edges of the element the content is positioned against
 * @param bounds - the visible area: the viewport within each clipping ancestor
 */
export const position_flip_to_fit = (
	position: Position,
	content: BoxEdges,
	anchor: BoxEdges,
	bounds: BoxEdges
): Position => {
	switch (position) {
		case 'bottom': {
			if (content.bottom <= bounds.bottom) return position;
			const gap = content.top - anchor.bottom;
			const flipped_top = anchor.top - gap - (content.bottom - content.top);
			return flipped_top >= bounds.top || anchor.top - bounds.top > bounds.bottom - anchor.bottom
				? 'top'
				: position;
		}
		case 'top': {
			if (content.top >= bounds.top) return position;
			const gap = anchor.top - content.bottom;
			const flipped_bottom = anchor.bottom + gap + (content.bottom - content.top);
			return flipped_bottom <= bounds.bottom ||
				bounds.bottom - anchor.bottom > anchor.top - bounds.top
				? 'bottom'
				: position;
		}
		case 'right': {
			if (content.right <= bounds.right) return position;
			const gap = content.left - anchor.right;
			const flipped_left = anchor.left - gap - (content.right - content.left);
			return flipped_left >= bounds.left || anchor.left - bounds.left > bounds.right - anchor.right
				? 'left'
				: position;
		}
		case 'left': {
			if (content.left >= bounds.left) return position;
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
 * Shifts a cardinal position's alignment when the content, as aligned at
 * `align`, overflows `bounds` across that position's axis (sideways for
 * `top` and `bottom`): the first of `align`, `start`, `end`, and `center`
 * that fits. Content that fits no alignment, and the non-cardinal positions,
 * keep `align`.
 *
 * @param position - where the content is placed
 * @param align - the content's alignment along its anchor's edge
 * @param content - the content's edges, untransformed; only its size is read
 * @param anchor - the edges of the element the content is positioned against
 * @param bounds - the visible area: the viewport within each clipping ancestor
 */
export const align_shift_to_fit = (
	position: Position,
	align: Alignment,
	content: BoxEdges,
	anchor: BoxEdges,
	bounds: BoxEdges
): Alignment => {
	if (position === 'center' || position === 'overlay') return align;
	const horizontal = position === 'top' || position === 'bottom';
	const size = horizontal ? content.right - content.left : content.bottom - content.top;
	const anchor_start = horizontal ? anchor.left : anchor.top;
	const anchor_end = horizontal ? anchor.right : anchor.bottom;
	const bounds_start = horizontal ? bounds.left : bounds.top;
	const bounds_end = horizontal ? bounds.right : bounds.bottom;
	const fits = (candidate: Alignment): boolean => {
		const start =
			candidate === 'start'
				? anchor_start
				: candidate === 'end'
					? anchor_end - size
					: (anchor_start + anchor_end - size) / 2;
		return start >= bounds_start && start + size <= bounds_end;
	};
	for (const candidate of [align, 'start', 'end', 'center'] as const) {
		if (fits(candidate)) return candidate;
	}
	return align;
};
