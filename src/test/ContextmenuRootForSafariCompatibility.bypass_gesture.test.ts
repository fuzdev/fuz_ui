/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, beforeEach, afterEach, vi } from 'vitest';

import ContextmenuRootForSafariCompatibility from '#lib/ContextmenuRootForSafariCompatibility.svelte';
import {
	CONTEXTMENU_DEFAULT_BYPASS_MOVE_TOLERANCE,
	CONTEXTMENU_DEFAULT_BYPASS_WINDOW,
	CONTEXTMENU_DEFAULT_LONGPRESS_DURATION
} from '#lib/contextmenu_helpers.ts';
import { unmount_component, create_contextmenu_event } from './test_helpers.ts';
import { create_menu_target, mount_contextmenu_root, touch } from './contextmenu_test_helpers.ts';

const X = 100;
const Y = 200;

describe('ContextmenuRootForSafariCompatibility - Tap-Then-Longpress Bypass Gesture', () => {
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

	const touchstart = (x = X, el = target, options?: TouchEventInit): void => {
		touch(el, 'touchstart', [[x, Y]], options);
	};

	/** A tap that lasts 100ms. */
	const tap = (x = X, el = target, options?: TouchEventInit): void => {
		touchstart(x, el, options);
		vi.advanceTimersByTime(100);
		touch(el, 'touchend');
	};

	const contextmenu_event = (x = X): MouseEvent => {
		const event = create_contextmenu_event(x, Y);
		target.dispatchEvent(event);
		return event;
	};

	/** Holds the current touch, and asserts that it opens nothing, as does its `contextmenu`. */
	const assert_bypassed = (x = X): void => {
		vi.advanceTimersByTime(CONTEXTMENU_DEFAULT_LONGPRESS_DURATION);
		assert.isFalse(mounted.contextmenu.opened);
		assert.isFalse(contextmenu_event(x).defaultPrevented);
		assert.isFalse(mounted.contextmenu.opened);
	};

	/** Holds the current touch, and asserts that the longpress opens the menu, at its end. */
	const assert_opens = (): void => {
		vi.advanceTimersByTime(CONTEXTMENU_DEFAULT_LONGPRESS_DURATION - 1);
		assert.isFalse(mounted.contextmenu.opened);
		vi.advanceTimersByTime(1);
		assert.isTrue(mounted.contextmenu.opened);
	};

	describe('a tap then a longpress', () => {
		test('is left to the browser, once', () => {
			mount();
			tap();
			vi.advanceTimersByTime(200);
			touchstart();
			assert_bypassed();

			const event = create_contextmenu_event(150, 250);
			target.dispatchEvent(event);
			assert.isTrue(event.defaultPrevented);
			assert.isTrue(mounted.contextmenu.opened);
			assert.strictEqual(mounted.contextmenu.x, 148);
			assert.strictEqual(mounted.contextmenu.y, 248);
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
			vi.advanceTimersByTime(200);
			touchstart();
			assert_opens();
		});

		test('is over when the finger lifts before the event', () => {
			mount();
			tap();
			vi.advanceTimersByTime(200);
			tap();
			// the next touch and the next event are the menu's again
			assert.isTrue(contextmenu_event().defaultPrevented);
			mounted.contextmenu.close();
			vi.advanceTimersByTime(1000);
			touchstart();
			assert_opens();
		});

		test('is found in the last two of three touches', () => {
			mount({ bypass_window: 300 });
			tap();
			vi.advanceTimersByTime(400);
			tap();
			vi.advanceTimersByTime(100);
			touchstart();
			assert_bypassed();
		});
	});

	// from the start of the first touch, which lasts 100ms
	describe('`bypass_window`', () => {
		test.each([
			['the default', undefined, CONTEXTMENU_DEFAULT_BYPASS_WINDOW],
			['a longer one', 1000, 1000],
			['a shorter one', 400, 400]
		])('%s holds up to its end', (_label, bypass_window, limit) => {
			mount(bypass_window === undefined ? undefined : { bypass_window });
			tap();
			vi.advanceTimersByTime(limit - 101);
			touchstart();
			assert_bypassed();
			touch(target, 'touchend');

			tap();
			vi.advanceTimersByTime(limit - 100);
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
			touch(target, 'touchend');

			tap();
			vi.advanceTimersByTime(100);
			touchstart(X + limit);
			assert_opens();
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
			assert.isTrue(contextmenu_event().defaultPrevented);
			assert.isTrue(mounted.contextmenu.opened);
		});
	});

	test('a tap on an editable element between two others forgets the first', () => {
		mount();
		tap();
		tap(X, create_menu_target(mounted.container, 'input'));
		vi.advanceTimersByTime(100);
		touchstart();
		assert_opens();
	});

	describe('touchcancel', () => {
		test('forgets the tap', () => {
			mount();
			tap();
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
			assert.isTrue(contextmenu_event().defaultPrevented);
			assert.isTrue(mounted.contextmenu.opened);
		});
	});
});
