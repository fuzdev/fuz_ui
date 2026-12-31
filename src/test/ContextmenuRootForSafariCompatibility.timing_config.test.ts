/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, beforeEach, afterEach, vi } from 'vitest';

import ContextmenuRootForSafariCompatibility from '#lib/ContextmenuRootForSafariCompatibility.svelte';
import {
	CONTEXTMENU_LONGPRESS_DURATION_DEFAULT,
	CONTEXTMENU_LONGPRESS_MOVE_TOLERANCE_DEFAULT
} from '#lib/contextmenu_helpers.ts';
import { unmount_component, create_contextmenu_event } from './test_helpers.ts';
import { create_menu_target, mount_contextmenu_root, touch } from './contextmenu_test_helpers.ts';

const X = 100;
const Y = 200;

// around when browsers fire `contextmenu` during a longpress
const BROWSER_LONGPRESS_DURATION = 500;

// `bypass_window` and `bypass_move_tolerance` are in the `bypass_gesture` tests
describe('ContextmenuRootForSafariCompatibility - Timing Configurations', () => {
	let mounted: ReturnType<typeof mount_contextmenu_root>;
	let target: HTMLElement;

	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(async () => {
		await unmount_component(mounted.instance, mounted.container);
		vi.useRealTimers();
	});

	/** Mounts a root and sets `target` to an element in it with a menu, which every test needs. */
	const mount = (props?: Record<string, unknown>): void => {
		mounted = mount_contextmenu_root(ContextmenuRootForSafariCompatibility, undefined, props);
		target = create_menu_target(mounted.container);
	};

	const contextmenu_event = (): MouseEvent => {
		const event = create_contextmenu_event(X, Y);
		target.dispatchEvent(event);
		return event;
	};

	test.each([
		['the default', undefined, CONTEXTMENU_LONGPRESS_DURATION_DEFAULT],
		['a shorter one', 200, 200],
		['a longer one', 2000, 2000]
	])('`longpress_duration`: %s opens the menu at its end', (_label, longpress_duration, limit) => {
		mount(longpress_duration === undefined ? undefined : { longpress_duration });
		touch(target, 'touchstart', [[X, Y]]);
		vi.advanceTimersByTime(limit - 1);
		assert.isFalse(mounted.contextmenu.opened);
		vi.advanceTimersByTime(1);
		assert.isTrue(mounted.contextmenu.opened);
	});

	describe('`longpress_move_tolerance`', () => {
		const cases: Array<[label: string, value: number | undefined, limit: number]> = [
			['the default', undefined, CONTEXTMENU_LONGPRESS_MOVE_TOLERANCE_DEFAULT],
			['none', 0, 0],
			['a smaller one', 2, 2],
			['a larger one', 50, 50]
		];

		test.each(cases)('%s allows a move of its distance', (_label, value, limit) => {
			mount(value === undefined ? undefined : { longpress_move_tolerance: value });
			touch(target, 'touchstart', [[X, Y]]);
			touch(target, 'touchmove', [[X + limit, Y]]);
			vi.advanceTimersByTime(CONTEXTMENU_LONGPRESS_DURATION_DEFAULT);
			assert.isTrue(mounted.contextmenu.opened);
		});

		test.each(cases)('%s ends the longpress at a longer move', (_label, value, limit) => {
			mount(value === undefined ? undefined : { longpress_move_tolerance: value });
			touch(target, 'touchstart', [[X, Y]]);
			touch(target, 'touchmove', [[X, Y + limit + 1]]);
			vi.advanceTimersByTime(CONTEXTMENU_LONGPRESS_DURATION_DEFAULT);
			assert.isFalse(mounted.contextmenu.opened);
		});

		test('measures the distance and not each axis', () => {
			mount({ longpress_move_tolerance: 10 });
			touch(target, 'touchstart', [[X, Y]]);
			touch(target, 'touchmove', [[X + 6, Y + 8]]); // 10 away
			vi.advanceTimersByTime(CONTEXTMENU_LONGPRESS_DURATION_DEFAULT);
			assert.isTrue(mounted.contextmenu.opened);
			mounted.contextmenu.close();

			touch(target, 'touchend');
			vi.advanceTimersByTime(1000);
			touch(target, 'touchstart', [[X, Y]]);
			touch(target, 'touchmove', [[X + 8, Y + 8]]); // about 11.3 away
			vi.advanceTimersByTime(CONTEXTMENU_LONGPRESS_DURATION_DEFAULT);
			assert.isFalse(mounted.contextmenu.opened);
		});
	});

	describe("the browser's `contextmenu` during a longpress", () => {
		test('before the longpress ends, opens the menu, and the longpress does nothing more', () => {
			mount({ longpress_duration: BROWSER_LONGPRESS_DURATION + 100 });
			touch(target, 'touchstart', [[X, Y]]);
			vi.advanceTimersByTime(BROWSER_LONGPRESS_DURATION);
			assert.isTrue(contextmenu_event().defaultPrevented);
			assert.isTrue(mounted.contextmenu.opened);

			mounted.contextmenu.close();
			vi.advanceTimersByTime(100);
			assert.isFalse(mounted.contextmenu.opened);
		});

		test.each([
			['with', BROWSER_LONGPRESS_DURATION],
			['after', BROWSER_LONGPRESS_DURATION - 100]
		])('%s the end of the longpress, is swallowed', (_label, longpress_duration) => {
			mount({ longpress_duration });
			touch(target, 'touchstart', [[X, Y]]);
			vi.advanceTimersByTime(BROWSER_LONGPRESS_DURATION);
			assert.isTrue(mounted.contextmenu.opened);
			const { params } = mounted.contextmenu;

			assert.isTrue(contextmenu_event().defaultPrevented);
			assert.isTrue(mounted.contextmenu.opened);
			assert.strictEqual(mounted.contextmenu.params, params);
		});

		test('is let through by a bypass, when a longpress would have ended before it', () => {
			mount({ longpress_duration: BROWSER_LONGPRESS_DURATION - 100 });
			touch(target, 'touchstart', [[X, Y]]);
			touch(target, 'touchend');
			vi.advanceTimersByTime(200);
			touch(target, 'touchstart', [[X, Y]]);
			vi.advanceTimersByTime(BROWSER_LONGPRESS_DURATION);
			assert.isFalse(mounted.contextmenu.opened);
			assert.isFalse(contextmenu_event().defaultPrevented);
			assert.isFalse(mounted.contextmenu.opened);
		});
	});
});
