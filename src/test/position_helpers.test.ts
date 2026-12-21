/**
 * Tests for the pure placement geometry: `to_anchored_edges`,
 * `to_anchored_placement`, `position_flip_to_fit`, `edges_slide_to_fit`,
 * `to_available_size`, and `box_intersect`.
 *
 * @module
 */

import { describe, test, assert } from 'vitest';

import {
	to_anchored_edges,
	to_anchored_placement,
	position_flip_to_fit,
	edges_slide_to_fit,
	to_available_size,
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

	test('sits flush against the anchor: a gap is the margin in the size passed', () => {
		assert.strictEqual(to_anchored_edges('bottom', 'center', anchor, width, height).top, 320);
		assert.strictEqual(to_anchored_edges('top', 'center', anchor, width, height).bottom, 300);
		assert.strictEqual(to_anchored_edges('right', 'center', anchor, width, height).left, 440);
		assert.strictEqual(to_anchored_edges('left', 'center', anchor, width, height).right, 400);
	});

	test('center sits over the anchor, ignoring alignment', () => {
		const expected: BoxEdges = { top: 285, bottom: 335, left: 370, right: 470 };
		assert.deepStrictEqual(to_anchored_edges('center', 'center', anchor, width, height), expected);
		assert.deepStrictEqual(to_anchored_edges('center', 'start', anchor, width, height), expected);
	});

	test("overlay takes the anchor's box, ignoring the size and alignment", () => {
		assert.deepStrictEqual(to_anchored_edges('overlay', 'end', anchor, width, height), anchor);
	});

	test('throws on an unknown position', () => {
		assert.throws(() => to_anchored_edges('nowhere' as Position, 'center', anchor, width, height));
	});
});

describe('to_anchored_placement', () => {
	const bounds: BoxEdges = { top: 0, right: 800, bottom: 600, left: 0 };

	test('keeps a position and alignment that fit', () => {
		const anchor: BoxEdges = { top: 300, right: 440, bottom: 320, left: 400 };
		const placement = to_anchored_placement('bottom', 'center', anchor, 100, 50, bounds);
		assert.strictEqual(placement.position, 'bottom');
		assert.deepStrictEqual(placement.edges, { top: 320, bottom: 370, left: 370, right: 470 });
	});

	test('flips to the other side', () => {
		const low: BoxEdges = { top: 560, right: 440, bottom: 580, left: 400 };
		const placement = to_anchored_placement('bottom', 'center', low, 100, 50, bounds);
		assert.strictEqual(placement.position, 'top');
		assert.strictEqual(placement.edges.bottom, 560);
		assert.strictEqual(placement.edges.top, 510);
	});

	test('slides near an edge, only as far as it takes', () => {
		const near_left: BoxEdges = { top: 300, right: 50, bottom: 320, left: 10 };
		const placement = to_anchored_placement('bottom', 'center', near_left, 100, 50, bounds);
		// centered it would start at -20
		assert.strictEqual(placement.edges.left, 0);
		assert.strictEqual(placement.edges.right, 100);
	});

	test('keeps an alignment that fits, with no slide', () => {
		const near_left: BoxEdges = { top: 300, right: 50, bottom: 320, left: 10 };
		const placement = to_anchored_placement('bottom', 'start', near_left, 100, 50, bounds);
		assert.strictEqual(placement.edges.left, 10);
	});

	test('flips and slides together', () => {
		const corner: BoxEdges = { top: 560, right: 790, bottom: 580, left: 750 };
		const placement = to_anchored_placement('bottom', 'center', corner, 100, 50, bounds);
		assert.strictEqual(placement.position, 'top');
		assert.deepStrictEqual(placement.edges, { top: 510, bottom: 560, left: 700, right: 800 });
	});

	test('slides wide content on a narrow viewport into the bounds', () => {
		const narrow: BoxEdges = { top: 0, right: 360, bottom: 700, left: 0 };
		const anchor: BoxEdges = { top: 300, right: 290, bottom: 340, left: 250 };
		const placement = to_anchored_placement('bottom', 'center', anchor, 320, 100, narrow);
		assert.strictEqual(placement.position, 'bottom');
		assert.deepStrictEqual(placement.edges, { top: 340, bottom: 440, left: 40, right: 360 });
	});

	test('content sized to the room on its side takes the other when that fits it', () => {
		// 180 tall, exactly the room below; above has 400
		const anchor: BoxEdges = { top: 400, right: 440, bottom: 420, left: 400 };
		const placement = to_anchored_placement('bottom', 'center', anchor, 100, 180, bounds);
		assert.strictEqual(placement.position, 'top');
	});

	test('content sized to the room on its side stays when the other has less', () => {
		// 400 tall, exactly the room below; above has 180
		const anchor: BoxEdges = { top: 180, right: 440, bottom: 200, left: 400 };
		const placement = to_anchored_placement('bottom', 'center', anchor, 100, 400, bounds);
		assert.strictEqual(placement.position, 'bottom');
	});

	test('center and overlay are placed as asked', () => {
		const anchor: BoxEdges = { top: 0, right: 40, bottom: 20, left: 0 };
		assert.strictEqual(
			to_anchored_placement('center', 'center', anchor, 100, 50, bounds).position,
			'center'
		);
		assert.deepStrictEqual(
			to_anchored_placement('overlay', 'center', anchor, 100, 50, bounds).edges,
			anchor
		);
	});
});

describe('to_available_size', () => {
	const bounds: BoxEdges = { top: 0, right: 800, bottom: 600, left: 0 };
	const anchor: BoxEdges = { top: 300, right: 440, bottom: 320, left: 400 };

	test.each([
		{ position: 'bottom', width: 800, height: 280 },
		{ position: 'top', width: 800, height: 300 },
		{ position: 'right', width: 360, height: 600 },
		{ position: 'left', width: 400, height: 600 },
		{ position: 'center', width: 800, height: 600 },
		{ position: 'overlay', width: 800, height: 600 }
	] as const)('$position', ({ position, width, height }) => {
		assert.deepStrictEqual(to_available_size(position, anchor, bounds), { width, height });
	});

	test('an anchor past the bounds leaves no room, never less', () => {
		const below: BoxEdges = { top: 700, right: 440, bottom: 720, left: 400 };
		assert.strictEqual(to_available_size('bottom', below, bounds).height, 0);
	});

	test('throws on an unknown position', () => {
		assert.throws(() => to_available_size('nowhere' as Position, anchor, bounds));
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

	test('content that reaches the edge of its side counts as out of room there', () => {
		// 100 tall with a 4px gap, ending exactly at the bounds' bottom
		const reaching: BoxEdges = { ...anchor, top: 456, bottom: 496 };
		assert.strictEqual(position_flip_to_fit('bottom', below(reaching), reaching, bounds), 'top');
		// a pixel short of it, it fits
		const short: BoxEdges = { ...anchor, top: 455, bottom: 495 };
		assert.strictEqual(position_flip_to_fit('bottom', below(short), short, bounds), 'bottom');
	});

	test('leaves center and overlay alone', () => {
		const outside: BoxEdges = { top: -100, bottom: 900, left: -100, right: 900 };
		assert.strictEqual(position_flip_to_fit('center', outside, anchor, bounds), 'center');
		assert.strictEqual(position_flip_to_fit('overlay', outside, anchor, bounds), 'overlay');
	});
});
