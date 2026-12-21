/**
 * Tests for the pure placement geometry: `to_anchored_edges`,
 * `to_anchored_placement`, `position_flip_to_fit`, `align_shift_to_fit`,
 * `edges_slide_to_fit`, and `box_intersect`.
 *
 * @module
 */

import { describe, test, assert } from 'vitest';

import {
	to_anchored_edges,
	to_anchored_placement,
	position_flip_to_fit,
	align_shift_to_fit,
	edges_slide_to_fit,
	box_intersect,
	type Position,
	type Alignment,
	type BoxEdges
} from '#lib/position_helpers.ts';

describe('to_anchored_edges', () => {
	// a 40x20 anchor, 100x50 content
	const anchor: BoxEdges = { top: 300, right: 440, bottom: 320, left: 400 };
	const width = 100;
	const height = 50;

	const CARDINAL_CASES: Array<{
		position: Position;
		align: Alignment;
		expected: { top: number; left: number };
	}> = [
		{ position: 'bottom', align: 'start', expected: { top: 320, left: 400 } },
		{ position: 'bottom', align: 'center', expected: { top: 320, left: 370 } },
		{ position: 'bottom', align: 'end', expected: { top: 320, left: 340 } },
		{ position: 'top', align: 'start', expected: { top: 250, left: 400 } },
		{ position: 'top', align: 'center', expected: { top: 250, left: 370 } },
		{ position: 'top', align: 'end', expected: { top: 250, left: 340 } },
		{ position: 'right', align: 'start', expected: { top: 300, left: 440 } },
		{ position: 'right', align: 'center', expected: { top: 285, left: 440 } },
		{ position: 'right', align: 'end', expected: { top: 270, left: 440 } },
		{ position: 'left', align: 'start', expected: { top: 300, left: 300 } },
		{ position: 'left', align: 'center', expected: { top: 285, left: 300 } },
		{ position: 'left', align: 'end', expected: { top: 270, left: 300 } }
	];

	test.each(CARDINAL_CASES)('$position/$align', ({ position, align, expected }) => {
		assert.deepStrictEqual(to_anchored_edges(position, align, anchor, width, height), {
			top: expected.top,
			left: expected.left,
			bottom: expected.top + height,
			right: expected.left + width
		});
	});

	test('the offset moves the content away from the anchor on its side', () => {
		assert.strictEqual(to_anchored_edges('bottom', 'center', anchor, width, height, 8).top, 328);
		assert.strictEqual(to_anchored_edges('top', 'center', anchor, width, height, 8).bottom, 292);
		assert.strictEqual(to_anchored_edges('right', 'center', anchor, width, height, 8).left, 448);
		assert.strictEqual(to_anchored_edges('left', 'center', anchor, width, height, 8).right, 392);
	});

	test('the offset leaves the alignment alone', () => {
		assert.strictEqual(to_anchored_edges('bottom', 'start', anchor, width, height, 8).left, 400);
		assert.strictEqual(to_anchored_edges('right', 'end', anchor, width, height, 8).bottom, 320);
	});

	test('center sits over the anchor, ignoring alignment and offset', () => {
		const expected: BoxEdges = { top: 285, bottom: 335, left: 370, right: 470 };
		assert.deepStrictEqual(to_anchored_edges('center', 'center', anchor, width, height), expected);
		assert.deepStrictEqual(
			to_anchored_edges('center', 'start', anchor, width, height, 8),
			expected
		);
	});

	test("overlay takes the anchor's box, ignoring the size, alignment, and offset", () => {
		assert.deepStrictEqual(to_anchored_edges('overlay', 'end', anchor, width, height, 8), anchor);
	});

	test('throws on an unknown position', () => {
		assert.throws(() => to_anchored_edges('nowhere' as Position, 'center', anchor, width, height));
	});
});

describe('to_anchored_placement', () => {
	const bounds: BoxEdges = { top: 0, right: 800, bottom: 600, left: 0 };

	test('keeps a position and alignment that fit', () => {
		const anchor: BoxEdges = { top: 300, right: 440, bottom: 320, left: 400 };
		const placement = to_anchored_placement('bottom', 'center', anchor, 100, 50, 4, bounds);
		assert.strictEqual(placement.position, 'bottom');
		assert.strictEqual(placement.align, 'center');
		assert.deepStrictEqual(placement.edges, { top: 324, bottom: 374, left: 370, right: 470 });
	});

	test('flips to the other side, keeping the offset', () => {
		const low: BoxEdges = { top: 560, right: 440, bottom: 580, left: 400 };
		const placement = to_anchored_placement('bottom', 'center', low, 100, 50, 4, bounds);
		assert.strictEqual(placement.position, 'top');
		assert.strictEqual(placement.edges.bottom, 556);
		assert.strictEqual(placement.edges.top, 506);
	});

	test('shifts the alignment near an edge', () => {
		const near_left: BoxEdges = { top: 300, right: 50, bottom: 320, left: 10 };
		const placement = to_anchored_placement('bottom', 'center', near_left, 100, 50, 0, bounds);
		assert.strictEqual(placement.align, 'start');
		assert.strictEqual(placement.edges.left, 10);
	});

	test('flips and shifts together', () => {
		const corner: BoxEdges = { top: 560, right: 790, bottom: 580, left: 750 };
		const placement = to_anchored_placement('bottom', 'center', corner, 100, 50, 0, bounds);
		assert.strictEqual(placement.position, 'top');
		assert.strictEqual(placement.align, 'end');
		assert.deepStrictEqual(placement.edges, { top: 510, bottom: 560, left: 690, right: 790 });
	});

	test('slides content that fits no alignment into the bounds', () => {
		// a narrow viewport, and content too wide for start, end, or center
		const narrow: BoxEdges = { top: 0, right: 360, bottom: 700, left: 0 };
		const anchor: BoxEdges = { top: 300, right: 290, bottom: 340, left: 250 };
		const placement = to_anchored_placement('bottom', 'center', anchor, 320, 100, 4, narrow);
		assert.strictEqual(placement.position, 'bottom');
		assert.strictEqual(placement.align, 'center');
		assert.deepStrictEqual(placement.edges, { top: 344, bottom: 444, left: 40, right: 360 });
	});

	test('center and overlay are placed as asked', () => {
		const anchor: BoxEdges = { top: 0, right: 40, bottom: 20, left: 0 };
		assert.strictEqual(
			to_anchored_placement('center', 'center', anchor, 100, 50, 0, bounds).position,
			'center'
		);
		assert.deepStrictEqual(
			to_anchored_placement('overlay', 'center', anchor, 100, 50, 0, bounds).edges,
			anchor
		);
	});
});

describe('edges_slide_to_fit', () => {
	const bounds: BoxEdges = { top: 0, right: 360, bottom: 600, left: 0 };

	test('keeps edges that fit, the same object', () => {
		const edges: BoxEdges = { top: 100, right: 300, bottom: 150, left: 200 };
		assert.strictEqual(edges_slide_to_fit('bottom', edges, bounds), edges);
	});

	test('slides left to fit the right edge', () => {
		const edges: BoxEdges = { top: 100, right: 430, bottom: 150, left: 110 };
		assert.deepStrictEqual(edges_slide_to_fit('bottom', edges, bounds), {
			top: 100,
			right: 360,
			bottom: 150,
			left: 40
		});
	});

	test('slides right to fit the left edge', () => {
		const edges: BoxEdges = { top: 100, right: 290, bottom: 150, left: -30 };
		assert.deepStrictEqual(edges_slide_to_fit('top', edges, bounds), {
			top: 100,
			right: 320,
			bottom: 150,
			left: 0
		});
	});

	test('slides up and down for left and right', () => {
		const low: BoxEdges = { top: 500, right: 100, bottom: 700, left: 0 };
		assert.deepStrictEqual(edges_slide_to_fit('right', low, bounds), {
			top: 400,
			right: 100,
			bottom: 600,
			left: 0
		});
		const high: BoxEdges = { top: -50, right: 100, bottom: 150, left: 0 };
		assert.deepStrictEqual(edges_slide_to_fit('left', high, bounds), {
			top: 0,
			right: 100,
			bottom: 200,
			left: 0
		});
	});

	test('content larger than the bounds keeps its start in view', () => {
		const wide: BoxEdges = { top: 100, right: 500, bottom: 150, left: 100 };
		assert.deepStrictEqual(edges_slide_to_fit('bottom', wide, bounds), {
			top: 100,
			right: 400,
			bottom: 150,
			left: 0
		});
	});

	test('never moves content toward or away from the anchor', () => {
		// below the bounds, on the axis `bottom` doesn't slide along
		const edges: BoxEdges = { top: 580, right: 300, bottom: 680, left: 200 };
		assert.strictEqual(edges_slide_to_fit('bottom', edges, bounds), edges);
	});

	test('leaves center and overlay alone', () => {
		const edges: BoxEdges = { top: -50, right: 500, bottom: 700, left: -100 };
		assert.strictEqual(edges_slide_to_fit('center', edges, bounds), edges);
		assert.strictEqual(edges_slide_to_fit('overlay', edges, bounds), edges);
	});
});

describe('box_intersect', () => {
	const box: BoxEdges = { top: 100, right: 300, bottom: 200, left: 200 };

	test('a box inside every clip is unchanged', () => {
		assert.deepStrictEqual(box_intersect(box, [{ top: 0, right: 800, bottom: 600, left: 0 }]), box);
		assert.deepStrictEqual(box_intersect(box, []), box);
	});

	test('each clip narrows it', () => {
		assert.deepStrictEqual(
			box_intersect(box, [
				{ top: 150, right: 800, bottom: 600, left: 0 },
				{ top: 0, right: 250, bottom: 600, left: 0 }
			]),
			{ top: 150, right: 250, bottom: 200, left: 200 }
		);
	});

	test('an axis a clip leaves open is untouched', () => {
		assert.deepStrictEqual(
			box_intersect(box, [{ top: -Infinity, right: 250, bottom: Infinity, left: 220 }]),
			{ top: 100, right: 250, bottom: 200, left: 220 }
		);
	});

	test('a box outside a clip, or only touching its edge, is null', () => {
		assert.isNull(box_intersect(box, [{ top: 300, right: 800, bottom: 600, left: 0 }]));
		assert.isNull(box_intersect(box, [{ top: 200, right: 800, bottom: 600, left: 0 }]));
	});
});

describe('position_flip_to_fit', () => {
	// a 40px-tall anchor in the middle of a 600px visible area, 100px tall content, 4px gap
	const bounds: BoxEdges = { top: 0, right: 800, bottom: 600, left: 0 };
	const anchor: BoxEdges = { top: 300, right: 420, bottom: 340, left: 380 };
	const below = (anchor_edges: BoxEdges): BoxEdges => ({
		top: anchor_edges.bottom + 4,
		bottom: anchor_edges.bottom + 104,
		left: anchor_edges.left,
		right: anchor_edges.right
	});

	test('keeps a position that fits', () => {
		assert.strictEqual(position_flip_to_fit('bottom', below(anchor), anchor, bounds), 'bottom');
	});

	test('flips bottom to top when below overflows and above fits', () => {
		const low: BoxEdges = { ...anchor, top: 520, bottom: 560 };
		assert.strictEqual(position_flip_to_fit('bottom', below(low), low, bounds), 'top');
	});

	test('takes the side with more room when neither fits', () => {
		const short: BoxEdges = { top: 200, right: 800, bottom: 360, left: 0 };
		// 100px above, 20px below, 104px needed
		assert.strictEqual(position_flip_to_fit('bottom', below(anchor), anchor, short), 'top');
	});

	test('keeps bottom when neither side fits and below has more room', () => {
		const tight: BoxEdges = { top: 250, right: 800, bottom: 420, left: 0 };
		assert.strictEqual(position_flip_to_fit('bottom', below(anchor), anchor, tight), 'bottom');
	});

	test('counts the gap on the flipped side', () => {
		// above needs 104px: 100 tall + the 4px gap; below has 103.5px, just more than above's 103
		const low: BoxEdges = { ...anchor, top: 103, bottom: 143 };
		const visible: BoxEdges = { ...bounds, bottom: 246.5 };
		assert.strictEqual(position_flip_to_fit('bottom', below(low), low, visible), 'bottom');
		const lower: BoxEdges = { ...anchor, top: 104, bottom: 144 };
		assert.strictEqual(position_flip_to_fit('bottom', below(lower), lower, visible), 'top');
	});

	test('flips top to bottom', () => {
		const high: BoxEdges = { ...anchor, top: 40, bottom: 80 };
		const content: BoxEdges = { top: -64, bottom: 36, left: 380, right: 420 };
		assert.strictEqual(position_flip_to_fit('top', content, high, bounds), 'bottom');
	});

	test('flips right to left and left to right', () => {
		const at_right: BoxEdges = { top: 300, bottom: 340, left: 740, right: 780 };
		const right_content: BoxEdges = { top: 300, bottom: 340, left: 784, right: 884 };
		assert.strictEqual(position_flip_to_fit('right', right_content, at_right, bounds), 'left');
		const at_left: BoxEdges = { top: 300, bottom: 340, left: 20, right: 60 };
		const left_content: BoxEdges = { top: 300, bottom: 340, left: -84, right: 16 };
		assert.strictEqual(position_flip_to_fit('left', left_content, at_left, bounds), 'right');
	});

	test('leaves center and overlay alone', () => {
		const outside: BoxEdges = { top: -100, bottom: 900, left: -100, right: 900 };
		assert.strictEqual(position_flip_to_fit('center', outside, anchor, bounds), 'center');
		assert.strictEqual(position_flip_to_fit('overlay', outside, anchor, bounds), 'overlay');
	});
});

describe('align_shift_to_fit', () => {
	const bounds: BoxEdges = { top: 0, right: 800, bottom: 600, left: 0 };
	// 320px wide content; only its size is read
	const content: BoxEdges = { top: 0, right: 320, bottom: 64, left: 0 };

	test('keeps an alignment that fits', () => {
		const anchor: BoxEdges = { top: 300, right: 420, bottom: 340, left: 380 };
		assert.strictEqual(align_shift_to_fit('bottom', 'center', content, anchor, bounds), 'center');
	});

	test('shifts a centered popover near the left edge to start', () => {
		const anchor: BoxEdges = { top: 300, right: 60, bottom: 340, left: 10 };
		assert.strictEqual(align_shift_to_fit('bottom', 'center', content, anchor, bounds), 'start');
	});

	test('shifts a centered popover near the right edge to end', () => {
		const anchor: BoxEdges = { top: 300, right: 790, bottom: 340, left: 740 };
		assert.strictEqual(align_shift_to_fit('top', 'center', content, anchor, bounds), 'end');
	});

	test('shifts along the vertical axis for left and right', () => {
		const tall: BoxEdges = { top: 0, right: 100, bottom: 300, left: 0 };
		const anchor: BoxEdges = { top: 560, right: 420, bottom: 590, left: 380 };
		assert.strictEqual(align_shift_to_fit('left', 'center', tall, anchor, bounds), 'end');
	});

	test('keeps the alignment when nothing fits', () => {
		const wide: BoxEdges = { top: 0, right: 900, bottom: 64, left: 0 };
		const anchor: BoxEdges = { top: 300, right: 420, bottom: 340, left: 380 };
		assert.strictEqual(align_shift_to_fit('bottom', 'center', wide, anchor, bounds), 'center');
	});

	test('leaves center and overlay alone', () => {
		const anchor: BoxEdges = { top: 300, right: 60, bottom: 340, left: 10 };
		assert.strictEqual(align_shift_to_fit('center', 'center', content, anchor, bounds), 'center');
		assert.strictEqual(align_shift_to_fit('overlay', 'end', content, anchor, bounds), 'end');
	});
});
