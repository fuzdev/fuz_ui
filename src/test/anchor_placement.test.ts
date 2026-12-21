// @vitest-environment jsdom

/**
 * Tests for `place_at_anchor`: the styles it writes, how it follows its
 * anchor, and the top layer. The geometry itself is in `position_helpers.test.ts`.
 *
 * @module
 */

import { describe, test, assert, vi, beforeEach, afterEach } from 'vitest';

import { place_at_anchor, type AnchorPlacementOptions } from '#lib/anchor_placement.ts';
import {
	stub_rect,
	stub_size,
	stub_matches,
	next_frame,
	TEST_VIEWPORT_WIDTH,
	TEST_VIEWPORT_HEIGHT
} from './placement_test_helpers.ts';

describe('place_at_anchor', () => {
	let anchor: HTMLElement;
	let content: HTMLElement;
	let cleanups: Array<() => void>;

	/** Attaches with the options, the anchor defaulting to the test's. */
	const place = (options: Partial<AnchorPlacementOptions> = {}, node = content): void => {
		const cleanup = place_at_anchor(() => ({ anchor, ...options }))(node);
		if (cleanup) cleanups.push(cleanup);
	};

	beforeEach(() => {
		anchor = document.createElement('button');
		content = document.createElement('div');
		document.body.append(anchor, content);
		// a 40x20 anchor in the middle of the viewport, 100x50 content
		stub_rect(anchor, { top: 300, left: 400, width: 40, height: 20 });
		stub_size(content, 100, 50);
		cleanups = [];
	});

	afterEach(() => {
		for (const cleanup of cleanups) cleanup();
		anchor.remove();
		content.remove();
	});

	test('fixes the element in place and clears the popover centering', () => {
		place();
		assert.strictEqual(content.style.position, 'fixed');
		assert.strictEqual(content.style.margin, '0px');
		assert.strictEqual(content.style.right, 'auto');
		assert.strictEqual(content.style.bottom, 'auto');
		assert.strictEqual(content.style.zIndex, '10');
	});

	test('defaults to below the anchor, centered', () => {
		place();
		assert.strictEqual(content.style.top, '320px');
		assert.strictEqual(content.style.left, '370px');
		assert.strictEqual(content.style.transformOrigin, 'top');
	});

	test.each([
		{ position: 'top', align: 'start', top: '250px', left: '400px', origin: 'bottom' },
		{ position: 'right', align: 'center', top: '285px', left: '440px', origin: 'left' },
		{ position: 'left', align: 'end', top: '270px', left: '300px', origin: 'right' },
		{ position: 'center', align: 'center', top: '285px', left: '370px', origin: 'center' }
	] as const)('$position/$align', ({ position, align, top, left, origin }) => {
		place({ position, align });
		assert.strictEqual(content.style.top, top);
		assert.strictEqual(content.style.left, left);
		assert.strictEqual(content.style.transformOrigin, origin);
	});

	test('the offset, a CSS length, is the gap', () => {
		place({ position: 'bottom', offset: '8px' });
		assert.strictEqual(content.style.top, '328px');
		assert.strictEqual(
			content.style.marginTop,
			'0px',
			'the margin it resolves through is put back'
		);
	});

	test("overlay takes the anchor's box, and leaving it gives the size back", async () => {
		let position: AnchorPlacementOptions['position'] = 'overlay';
		const cleanup = place_at_anchor(() => ({ anchor, position }))(content);
		if (cleanup) cleanups.push(cleanup);
		assert.strictEqual(content.style.top, '300px');
		assert.strictEqual(content.style.left, '400px');
		assert.strictEqual(content.style.width, '40px');
		assert.strictEqual(content.style.height, '20px');

		position = 'bottom';
		await next_frame();
		assert.strictEqual(content.style.width, '');
		assert.strictEqual(content.style.height, '');
		assert.strictEqual(content.style.top, '320px');
	});

	test('takes the other side when its own has no room', () => {
		stub_rect(anchor, { top: TEST_VIEWPORT_HEIGHT - 30, left: 400, width: 40, height: 20 });
		place({ position: 'bottom' });
		assert.strictEqual(content.style.top, `${TEST_VIEWPORT_HEIGHT - 30 - 50}px`);
		assert.strictEqual(content.style.transformOrigin, 'bottom');
	});

	test('takes another alignment near an edge', () => {
		stub_rect(anchor, { top: 300, left: TEST_VIEWPORT_WIDTH - 50, width: 40, height: 20 });
		place({ position: 'bottom', align: 'center' });
		assert.strictEqual(content.style.left, `${TEST_VIEWPORT_WIDTH - 10 - 100}px`, 'end-aligned');
	});

	test('slides into view when no alignment fits', () => {
		// too wide for start, end, or center against an anchor near the right edge
		stub_rect(anchor, { top: 300, left: TEST_VIEWPORT_WIDTH - 100, width: 40, height: 20 });
		stub_size(content, TEST_VIEWPORT_WIDTH - 20, 50);
		place({ position: 'bottom', align: 'center' });
		assert.strictEqual(content.style.left, '20px', "its right edge at the viewport's");
		assert.strictEqual(content.style.top, '320px', 'still below the anchor');
	});

	test('content wider than the viewport keeps its left edge in view', () => {
		stub_size(content, TEST_VIEWPORT_WIDTH + 200, 50);
		place({ position: 'bottom', align: 'center' });
		assert.strictEqual(content.style.left, '0px');
	});

	test('follows the anchor as it moves', async () => {
		place();
		assert.strictEqual(content.style.top, '320px');

		stub_rect(anchor, { top: 100, left: 200, width: 40, height: 20 });
		await next_frame();
		assert.strictEqual(content.style.top, '120px');
		assert.strictEqual(content.style.left, '170px');
	});

	test('follows its own size', async () => {
		place({ position: 'top' });
		assert.strictEqual(content.style.top, '250px');

		stub_size(content, 100, 80);
		await next_frame();
		assert.strictEqual(content.style.top, '220px');
	});

	test('reads its options on every frame', async () => {
		const options: AnchorPlacementOptions = { anchor, position: 'bottom' };
		const cleanup = place_at_anchor(() => options)(content);
		if (cleanup) cleanups.push(cleanup);

		options.position = 'right';
		options.offset = '4px';
		await next_frame();
		assert.strictEqual(content.style.left, '444px');
	});

	test('cleanup stops following and leaves the element where it is', async () => {
		const cleanup = place_at_anchor(() => ({ anchor }))(content);
		cleanup?.();

		stub_rect(anchor, { top: 100, left: 200, width: 40, height: 20 });
		await next_frame();
		assert.strictEqual(content.style.top, '320px');
		assert.strictEqual(content.style.position, 'fixed');
	});

	describe('an anchor out of view', () => {
		/** An ancestor that clips; jsdom's computed style doesn't expand the `overflow` shorthand. */
		const create_scroller = (): HTMLElement => {
			const scroller = document.createElement('div');
			scroller.style.overflowX = 'auto';
			scroller.style.overflowY = 'auto';
			document.body.append(scroller);
			cleanups.push(() => scroller.remove());
			return scroller;
		};

		test('hides the element with no anchor, and shows it once there is one', async () => {
			let current: HTMLElement | null = null;
			const cleanup = place_at_anchor(() => ({ anchor: current }))(content);
			if (cleanup) cleanups.push(cleanup);
			assert.strictEqual(content.style.visibility, 'hidden');

			current = anchor;
			await next_frame();
			assert.strictEqual(content.style.visibility, '');
			assert.strictEqual(content.style.top, '320px');
		});

		test('hides the element when the anchor leaves the document', async () => {
			place();
			anchor.remove();
			await next_frame();
			assert.strictEqual(content.style.visibility, 'hidden');
		});

		test('hides the element when the anchor is past the viewport', async () => {
			place();
			stub_rect(anchor, { top: -100, left: 400, width: 40, height: 20 });
			await next_frame();
			assert.strictEqual(content.style.visibility, 'hidden');

			stub_rect(anchor, { top: 300, left: 400, width: 40, height: 20 });
			await next_frame();
			assert.strictEqual(content.style.visibility, '');
		});

		test('hangs from the part of the anchor a clipping ancestor leaves in view', () => {
			const scroller = create_scroller();
			scroller.append(anchor);
			// the scroller shows 280 to 310, so the anchor's lower half is cut off
			stub_rect(scroller, { top: 280, left: 0, width: 800, height: 30 });
			Object.defineProperty(scroller, 'clientWidth', { configurable: true, value: 800 });
			Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 30 });

			place({ position: 'bottom' });
			assert.strictEqual(content.style.top, '310px');
		});

		test('hides the element when a clipping ancestor covers the whole anchor', () => {
			const scroller = create_scroller();
			scroller.append(anchor);
			stub_rect(scroller, { top: 0, left: 0, width: 800, height: 100 });
			Object.defineProperty(scroller, 'clientWidth', { configurable: true, value: 800 });
			Object.defineProperty(scroller, 'clientHeight', { configurable: true, value: 100 });

			place();
			assert.strictEqual(content.style.visibility, 'hidden');
		});

		test('a fixed anchor is clipped by no ancestor', () => {
			const scroller = create_scroller();
			scroller.append(anchor);
			anchor.style.position = 'fixed';
			stub_rect(scroller, { top: 0, left: 0, width: 800, height: 100 });

			place();
			assert.strictEqual(content.style.visibility, '');
			assert.strictEqual(content.style.top, '320px');
		});
	});

	describe('the top layer', () => {
		test('without the Popover API the element is placed all the same', () => {
			// jsdom has no `showPopover`
			assert.strictEqual(content.showPopover, undefined);
			place();
			assert.isFalse(content.hasAttribute('popover'));
			assert.strictEqual(content.style.top, '320px');
		});

		test('shows the element as a manual popover', () => {
			const show_popover = vi.fn();
			content.showPopover = show_popover;
			// jsdom doesn't know `:popover-open`
			stub_matches(content, ':popover-open', () => false);
			place();
			assert.strictEqual(content.getAttribute('popover'), 'manual');
			assert.strictEqual(show_popover.mock.calls.length, 1);
		});

		test('keeps a popover attribute the element already has', () => {
			content.setAttribute('popover', 'hint');
			content.showPopover = vi.fn();
			stub_matches(content, ':popover-open', () => false);
			place();
			assert.strictEqual(content.getAttribute('popover'), 'hint');
		});

		test("doesn't show one already shown", () => {
			const show_popover = vi.fn();
			content.showPopover = show_popover;
			stub_matches(content, ':popover-open', () => true);
			place();
			assert.strictEqual(show_popover.mock.calls.length, 0);
		});

		test("doesn't show an element outside the document", () => {
			const detached = document.createElement('div');
			const show_popover = vi.fn();
			detached.showPopover = show_popover;
			place({}, detached);
			assert.strictEqual(show_popover.mock.calls.length, 0);
		});
	});
});
