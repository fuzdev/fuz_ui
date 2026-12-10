/**
 * Tests for `generate_position_styles`, `position_flip_to_fit`, and `align_shift_to_fit` — pure position calculation.
 *
 * @module
 */

import { describe, test, assert } from 'vitest';

import {
	generate_position_styles,
	position_flip_to_fit,
	align_shift_to_fit,
	type Position,
	type Alignment,
	type BoxEdges
} from '#lib/position_helpers.ts';

const COMMON_STYLES = { position: 'absolute', 'z-index': '10' };

describe('generate_position_styles', () => {
	// --- cardinal positions (all 12 combos) ---

	const CARDINAL_CASES: Array<{
		position: Position;
		align: Alignment;
		expected: Record<string, string>;
	}> = [
		// left
		{
			position: 'left',
			align: 'start',
			expected: {
				...COMMON_STYLES,
				right: '100%',
				left: 'auto',
				top: '0',
				bottom: 'auto',
				transform: '',
				'transform-origin': 'right'
			}
		},
		{
			position: 'left',
			align: 'center',
			expected: {
				...COMMON_STYLES,
				right: '100%',
				left: 'auto',
				top: '50%',
				bottom: 'auto',
				transform: 'translateY(-50%)',
				'transform-origin': 'right'
			}
		},
		{
			position: 'left',
			align: 'end',
			expected: {
				...COMMON_STYLES,
				right: '100%',
				left: 'auto',
				top: 'auto',
				bottom: '0',
				transform: '',
				'transform-origin': 'right'
			}
		},
		// right
		{
			position: 'right',
			align: 'start',
			expected: {
				...COMMON_STYLES,
				left: '100%',
				right: 'auto',
				top: '0',
				bottom: 'auto',
				transform: '',
				'transform-origin': 'left'
			}
		},
		{
			position: 'right',
			align: 'center',
			expected: {
				...COMMON_STYLES,
				left: '100%',
				right: 'auto',
				top: '50%',
				bottom: 'auto',
				transform: 'translateY(-50%)',
				'transform-origin': 'left'
			}
		},
		{
			position: 'right',
			align: 'end',
			expected: {
				...COMMON_STYLES,
				left: '100%',
				right: 'auto',
				top: 'auto',
				bottom: '0',
				transform: '',
				'transform-origin': 'left'
			}
		},
		// top
		{
			position: 'top',
			align: 'start',
			expected: {
				...COMMON_STYLES,
				bottom: '100%',
				top: 'auto',
				left: '0',
				right: 'auto',
				transform: '',
				'transform-origin': 'bottom'
			}
		},
		{
			position: 'top',
			align: 'center',
			expected: {
				...COMMON_STYLES,
				bottom: '100%',
				top: 'auto',
				left: '50%',
				right: 'auto',
				transform: 'translateX(-50%)',
				'transform-origin': 'bottom'
			}
		},
		{
			position: 'top',
			align: 'end',
			expected: {
				...COMMON_STYLES,
				bottom: '100%',
				top: 'auto',
				left: 'auto',
				right: '0',
				transform: '',
				'transform-origin': 'bottom'
			}
		},
		// bottom
		{
			position: 'bottom',
			align: 'start',
			expected: {
				...COMMON_STYLES,
				top: '100%',
				bottom: 'auto',
				left: '0',
				right: 'auto',
				transform: '',
				'transform-origin': 'top'
			}
		},
		{
			position: 'bottom',
			align: 'center',
			expected: {
				...COMMON_STYLES,
				top: '100%',
				bottom: 'auto',
				left: '50%',
				right: 'auto',
				transform: 'translateX(-50%)',
				'transform-origin': 'top'
			}
		},
		{
			position: 'bottom',
			align: 'end',
			expected: {
				...COMMON_STYLES,
				top: '100%',
				bottom: 'auto',
				left: 'auto',
				right: '0',
				transform: '',
				'transform-origin': 'top'
			}
		}
	];

	test.each(CARDINAL_CASES)('$position/$align', ({ position, align, expected }) => {
		assert.deepStrictEqual(generate_position_styles(position, align), expected);
	});

	// --- center and overlay ---

	test('center', () => {
		assert.deepStrictEqual(generate_position_styles('center'), {
			...COMMON_STYLES,
			top: '50%',
			left: '50%',
			transform: 'translate(-50%, -50%)',
			'transform-origin': 'center'
		});
	});

	test('overlay', () => {
		assert.deepStrictEqual(generate_position_styles('overlay'), {
			...COMMON_STYLES,
			top: '0',
			left: '0',
			width: '100%',
			height: '100%',
			'transform-origin': 'center'
		});
	});

	test('center ignores alignment and offset', () => {
		const base = generate_position_styles('center');
		assert.deepStrictEqual(generate_position_styles('center', 'start', '10px'), base);
		assert.deepStrictEqual(generate_position_styles('center', 'end', '20px'), base);
	});

	test('overlay ignores alignment and offset', () => {
		const base = generate_position_styles('overlay');
		assert.deepStrictEqual(generate_position_styles('overlay', 'start', '10px'), base);
		assert.deepStrictEqual(generate_position_styles('overlay', 'end', '20px'), base);
	});

	// --- offsets ---

	test.each<{ position: Position; prop: string }>([
		{ position: 'left', prop: 'right' },
		{ position: 'right', prop: 'left' },
		{ position: 'top', prop: 'bottom' },
		{ position: 'bottom', prop: 'top' }
	])('$position offset applies calc to $prop', ({ position, prop }) => {
		const styles = generate_position_styles(position, 'start', '10px');
		assert.strictEqual(styles[prop], 'calc(100% + 10px)');
	});

	test('offset accepts different CSS units', () => {
		assert.strictEqual(
			generate_position_styles('left', 'start', '5rem').right,
			'calc(100% + 5rem)'
		);
		assert.strictEqual(
			generate_position_styles('left', 'start', '-8px').right,
			'calc(100% + -8px)'
		);
	});

	test('offset "0px" is treated as non-zero (string comparison)', () => {
		// has_offset uses `offset !== '0'`, so '0px' triggers the calc path
		const styles = generate_position_styles('left', 'start', '0px');
		assert.strictEqual(styles.right, 'calc(100% + 0px)');
	});

	// --- defaults and error handling ---

	test('defaults to center/center/0', () => {
		assert.deepStrictEqual(generate_position_styles(), generate_position_styles('center'));
	});

	test('throws on invalid position', () => {
		// @ts-expect-error testing invalid position
		assert.throws(() => generate_position_styles('invalid'));
	});

	// --- exhaustive smoke test ---

	test('all position/alignment/offset combinations produce valid styles', () => {
		const positions: Array<Position> = ['left', 'right', 'top', 'bottom', 'center', 'overlay'];
		const alignments: Array<Alignment> = ['start', 'center', 'end'];

		for (const position of positions) {
			for (const align of alignments) {
				for (const offset of ['0', '10px']) {
					const styles = generate_position_styles(position, align, offset);
					assert.strictEqual(styles.position, 'absolute');
					assert.strictEqual(styles['z-index'], '10');
				}
			}
		}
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
