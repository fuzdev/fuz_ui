/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, beforeEach, afterEach, vi } from 'vitest';
import { flushSync } from 'svelte';

import ContextmenuRoot from '#lib/ContextmenuRoot.svelte';
import {
	CONTEXTMENU_DEFAULT_BYPASS_MOVE_TOLERANCE,
	CONTEXTMENU_DEFAULT_BYPASS_WINDOW
} from '#lib/contextmenu_helpers.ts';
import { unmount_component, create_contextmenu_event, create_mouse_event } from './test_helpers.ts';
import { create_menu_target, mount_contextmenu_root, touch } from './contextmenu_test_helpers.ts';

const X = 100;
const Y = 200;

describe('ContextmenuRoot - Tap-Then-Longpress Bypass Gesture', () => {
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
		mounted = mount_contextmenu_root(ContextmenuRoot, undefined, props);
		target = create_menu_target(mounted.container);
	};

	const touchstart = (x = X, el = target, options?: TouchEventInit): void => {
		touch(el, 'touchstart', [[x, Y]], options);
	};

	const tap = (x = X, el = target, options?: TouchEventInit): void => {
		touchstart(x, el, options);
		touch(el, 'touchend');
	};

	const contextmenu_event = (x = X): MouseEvent => {
		const event = create_contextmenu_event(x, Y);
		target.dispatchEvent(event);
		return event;
	};

	/** Fires a `contextmenu` event, and asserts that it's left to the browser. */
	const assert_bypassed = (x = X): void => {
		assert.isFalse(contextmenu_event(x).defaultPrevented);
		assert.isFalse(mounted.contextmenu.opened);
	};

	/** Fires a `contextmenu` event, and asserts that it opens the menu. */
	const assert_opens = (x = X): void => {
		assert.isTrue(contextmenu_event(x).defaultPrevented);
		assert.isTrue(mounted.contextmenu.opened);
	};

	describe('a tap then a longpress', () => {
		test('is left to the browser, once', () => {
			mount();
			tap();
			vi.advanceTimersByTime(300);
			touchstart();
			assert_bypassed();
			assert_opens();
		});

		test('is left to the browser when the first touch has no end', () => {
			mount();
			touchstart();
			vi.advanceTimersByTime(300);
			touchstart();
			assert_bypassed();
		});

		test('opens the menu without `bypass_with_tap_then_longpress`', () => {
			mount({ bypass_with_tap_then_longpress: false });
			tap();
			vi.advanceTimersByTime(300);
			touchstart();
			assert_opens();
		});

		test('opens the menu when the finger lifts before the event', () => {
			mount();
			tap();
			vi.advanceTimersByTime(200);
			tap();
			vi.advanceTimersByTime(100);
			assert_opens();
		});

		test('is found in the last two of three touches', () => {
			mount({ bypass_window: 300 });
			tap();
			vi.advanceTimersByTime(400);
			tap();
			vi.advanceTimersByTime(200);
			touchstart();
			assert_bypassed();
		});
	});

	describe('`bypass_window`', () => {
		test.each([
			['the default', undefined, CONTEXTMENU_DEFAULT_BYPASS_WINDOW],
			['a longer one', 1000, 1000],
			['a shorter one', 300, 300]
		])('%s holds up to its end', (_label, bypass_window, limit) => {
			mount(bypass_window === undefined ? undefined : { bypass_window });
			tap();
			vi.advanceTimersByTime(limit - 1);
			touchstart();
			assert_bypassed();

			tap();
			vi.advanceTimersByTime(limit);
			touchstart();
			assert_opens();
		});
	});

	describe('`bypass_move_tolerance`', () => {
		test.each([
			['the default', undefined, CONTEXTMENU_DEFAULT_BYPASS_MOVE_TOLERANCE],
			['a larger one', 40, 40],
			['a smaller one', 5, 5]
		])('%s holds up to its distance', (_label, bypass_move_tolerance, limit) => {
			mount(bypass_move_tolerance === undefined ? undefined : { bypass_move_tolerance });
			tap();
			vi.advanceTimersByTime(100);
			touchstart(X + limit - 1);
			assert_bypassed(X + limit - 1);

			tap();
			vi.advanceTimersByTime(100);
			touchstart(X + limit);
			assert_opens(X + limit);
		});
	});

	describe('a first touch that is no tap', () => {
		test('while the menu is open', () => {
			mount();
			mounted.contextmenu.open([], X, Y);
			tap();
			mounted.contextmenu.close();
			vi.advanceTimersByTime(100);
			touchstart();
			assert_opens();
		});

		test('with two fingers', () => {
			mount();
			touch(target, 'touchstart', [
				[X, Y],
				[X + 50, Y]
			]);
			touch(target, 'touchend');
			vi.advanceTimersByTime(100);
			touchstart();
			assert_opens();
		});

		test('on an editable element', () => {
			mount();
			tap(X, create_menu_target(mounted.container, 'input'));
			vi.advanceTimersByTime(100);
			touchstart();
			assert_opens();
		});

		test('with the shift key', () => {
			mount();
			tap(X, target, { shiftKey: true });
			vi.advanceTimersByTime(100);
			touchstart();
			assert_opens();
		});

		test('followed by the mouse and no second touch', () => {
			mount();
			tap();
			vi.advanceTimersByTime(100);
			assert_opens();
		});
	});

	describe('touchcancel', () => {
		test('forgets the tap', () => {
			mount();
			touchstart();
			touch(target, 'touchcancel');
			vi.advanceTimersByTime(100);
			touchstart();
			assert_opens();
		});

		test('forgets a detected tap and longpress', () => {
			mount();
			tap();
			vi.advanceTimersByTime(100);
			touchstart();
			touch(target, 'touchcancel');
			assert_opens();
		});

		test('ends the touch, so a later press outside closes the menu', () => {
			mount();
			touchstart();
			assert_opens();
			flushSync(); // the open menu listens for presses
			touch(target, 'touchcancel');
			target.dispatchEvent(create_mouse_event('mousedown'));
			assert.isFalse(mounted.contextmenu.opened);
		});
	});
});
