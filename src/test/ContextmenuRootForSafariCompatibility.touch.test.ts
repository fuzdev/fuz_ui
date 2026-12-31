/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, beforeEach, afterEach, vi } from 'vitest';
import { flushSync } from 'svelte';

import ContextmenuRootForSafariCompatibility from '#lib/ContextmenuRootForSafariCompatibility.svelte';
import {
	CONTEXTMENU_LONGPRESS_DURATION_DEFAULT,
	CONTEXTMENU_LONGPRESS_MOVE_TOLERANCE_DEFAULT
} from '#lib/contextmenu_helpers.ts';
import { unmount_component, create_mouse_event, create_contextmenu_event } from './test_helpers.ts';
import {
	create_menu_target,
	mount_contextmenu_root,
	setup_contextmenu_attachment,
	touch
} from './contextmenu_test_helpers.ts';

const X = 100;
const Y = 200;

describe('ContextmenuRootForSafariCompatibility - Touch Event Handling', () => {
	let mounted: ReturnType<typeof mount_contextmenu_root>;
	let target: HTMLElement;

	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(async () => {
		await unmount_component(mounted.instance, mounted.container);
		vi.useRealTimers();
	});

	/** Mounts a root and sets `target` to an element in it with a menu, which most tests need. */
	const mount = (props?: Record<string, unknown>): void => {
		mounted = mount_contextmenu_root(ContextmenuRootForSafariCompatibility, undefined, props);
		target = create_menu_target(mounted.container);
	};

	/** Waits for as long as a longpress takes, and renders what it opened. */
	const hold = (): void => {
		vi.advanceTimersByTime(CONTEXTMENU_LONGPRESS_DURATION_DEFAULT);
		flushSync();
	};

	/** Opens the menu with a longpress, whose touch goes on. */
	const longpress = (): void => {
		touch(target, 'touchstart', [[X, Y]]);
		hold();
		assert.isTrue(mounted.contextmenu.opened);
	};

	const contextmenu_event = (): MouseEvent => {
		const event = create_contextmenu_event(X, Y);
		target.dispatchEvent(event);
		return event;
	};

	/** Clicks the menu's first entry, and returns whether the click was blocked. */
	const click_is_blocked = (): boolean => {
		flushSync();
		const item = mounted.container.querySelector('.contextmenu [role="menuitem"]');
		assert.ok(item, 'the menu is rendered');
		const click = create_mouse_event('click');
		// the entry swallows the click it takes, so look at the event as it reaches the entry
		let reached = false;
		item.addEventListener('click', () => (reached = true), { once: true, capture: true });
		item.dispatchEvent(click);
		assert.isTrue(reached || click.defaultPrevented);
		return !reached;
	};

	const is_pending = (): boolean => document.body.classList.contains('contextmenu-pending');

	describe('a longpress', () => {
		test('opens the menu at the touch', () => {
			mount();
			touch(target, 'touchstart', [[123, 456]]);
			hold();
			assert.isTrue(mounted.contextmenu.opened);
			assert.strictEqual(mounted.contextmenu.x, 121);
			assert.strictEqual(mounted.contextmenu.y, 454);
		});

		test('ends with the touch', () => {
			mount();
			touch(target, 'touchstart', [[X, Y]]);
			vi.advanceTimersByTime(200);
			touch(target, 'touchend');
			hold();
			assert.isFalse(mounted.contextmenu.opened);
		});

		test('ends with a cancelled touch', () => {
			mount();
			touch(target, 'touchstart', [[X, Y]]);
			vi.advanceTimersByTime(200);
			touch(target, 'touchcancel');
			hold();
			assert.isFalse(mounted.contextmenu.opened);
		});

		test('goes nowhere while the menu is open', () => {
			mount();
			mounted.contextmenu.open([], 150, 250);
			touch(target, 'touchstart', [[X, Y]]);
			hold();
			assert.strictEqual(mounted.contextmenu.x, 150);
			assert.strictEqual(mounted.contextmenu.y, 250);
		});

		test('takes one finger', () => {
			mount();
			touch(target, 'touchstart', [
				[X, Y],
				[X + 50, Y]
			]);
			assert.isFalse(is_pending());
			hold();
			assert.isFalse(mounted.contextmenu.opened);
		});

		test('ends when a second finger joins', () => {
			mount();
			touch(target, 'touchstart', [[X, Y]]);
			touch(target, 'touchstart', [
				[X, Y],
				[X + 50, Y]
			]);
			assert.isFalse(is_pending());
			hold();
			assert.isFalse(mounted.contextmenu.opened);
		});

		test('leaves an editable element alone', () => {
			mount();
			touch(create_menu_target(mounted.container, 'input'), 'touchstart', [[X, Y]]);
			assert.isFalse(is_pending());
			hold();
			assert.isFalse(mounted.contextmenu.opened);
		});
	});

	describe('a touch whose end is never heard', () => {
		test('leaves the next longpress its selection blocking', () => {
			mount({ bypass_with_tap_then_longpress: false });
			longpress();
			mounted.contextmenu.close();
			touch(target, 'touchstart', [[X, Y]]);
			assert.isTrue(is_pending());
		});

		test('opens nothing once the root unmounts', async () => {
			mount();
			touch(target, 'touchstart', [[X, Y]]);
			await unmount_component(mounted.instance, mounted.container);
			assert.isFalse(is_pending());
			hold();
			assert.isFalse(mounted.contextmenu.opened);
			mount(); // for `afterEach`
		});
	});

	// see also the `timing_config` tests, for when it comes before the end of the longpress
	describe("the browser's `contextmenu`", () => {
		test('is swallowed after a longpress opened the menu, once', () => {
			mount();
			longpress();
			const { params } = mounted.contextmenu;
			assert.isTrue(contextmenu_event().defaultPrevented);
			assert.strictEqual(mounted.contextmenu.params, params);

			// the next is a right-click of its own, which moves the menu
			target.dispatchEvent(create_contextmenu_event(150, 250));
			assert.strictEqual(mounted.contextmenu.x, 148);
		});

		test('goes through after a longpress that opened nothing', () => {
			mount();
			target = document.createElement('div'); // without a menu
			mounted.container.appendChild(target);
			touch(target, 'touchstart', [[X, Y]]);
			hold();
			assert.isFalse(mounted.contextmenu.opened);
			assert.isFalse(contextmenu_event().defaultPrevented);
			assert.isFalse(mounted.contextmenu.opened);
		});

		test('opens the menu without a touch, and a longpress still does later', () => {
			mount();
			assert.isTrue(contextmenu_event().defaultPrevented);
			assert.isTrue(mounted.contextmenu.opened);
			mounted.contextmenu.close();

			touch(target, 'touchstart', [[150, 250]]);
			hold();
			assert.isTrue(mounted.contextmenu.opened);
			assert.strictEqual(mounted.contextmenu.x, 148);
			assert.strictEqual(mounted.contextmenu.y, 248);
		});

		test('opens the menu in a touch after one whose longpress did', () => {
			mount();
			longpress();
			touch(target, 'touchend');
			mounted.contextmenu.close();

			vi.advanceTimersByTime(1000);
			touch(target, 'touchstart', [[X, Y]]);
			vi.advanceTimersByTime(100);
			assert.isTrue(contextmenu_event().defaultPrevented);
			assert.isTrue(mounted.contextmenu.opened);
		});
	});

	describe('the release of the touch that opened the menu', () => {
		test('is swallowed, and one click after it blocked', () => {
			mount();
			longpress();
			assert.isTrue(touch(target, 'touchend').defaultPrevented);
			// iOS can make a click from the touch regardless
			assert.isTrue(click_is_blocked());
			assert.isTrue(mounted.contextmenu.opened);
			assert.isFalse(click_is_blocked());
		});

		test('leaves the clicks of a later touch alone', () => {
			mount({ bypass_with_tap_then_longpress: false });
			longpress();
			touch(target, 'touchend');
			mounted.contextmenu.close();
			longpress();
			assert.isFalse(click_is_blocked());
		});

		test("activates nothing when the browser's `contextmenu` opened the menu", async () => {
			mount();
			let activated = false;
			await setup_contextmenu_attachment(target, [
				{ snippet: 'text', props: { label: 'First', icon: '🧪', run: () => (activated = true) } }
			]);
			touch(target, 'touchstart', [[X, Y]]);
			vi.advanceTimersByTime(100);
			contextmenu_event();
			assert.isTrue(mounted.contextmenu.opened);

			// swallowed, the browser makes no mouse events from it, and a click is blocked regardless
			assert.isTrue(touch(target, 'touchend').defaultPrevented);
			assert.isTrue(click_is_blocked());
			vi.runAllTimers(); // an entry activates after a timeout
			assert.isFalse(activated);
			assert.isTrue(mounted.contextmenu.opened);
		});
	});

	describe('a click on a menu that no touch opened', () => {
		const TEST_ENTRY = {
			snippet: 'text',
			props: { label: 'Test', icon: '🧪', run: () => undefined }
		} as const;

		test('is not blocked', () => {
			mount();
			mounted.contextmenu.open([TEST_ENTRY], X, Y);
			assert.isFalse(click_is_blocked());
		});

		test('is not blocked after a touch too short for a longpress', () => {
			mount();
			touch(target, 'touchstart', [[X, Y]]);
			vi.advanceTimersByTime(200);
			assert.isFalse(touch(target, 'touchend').defaultPrevented);
			mounted.contextmenu.open([TEST_ENTRY], X, Y);
			assert.isFalse(click_is_blocked());
		});

		test('is not blocked after a bypass', () => {
			mount();
			touch(target, 'touchstart', [[X, Y]]);
			touch(target, 'touchend');
			vi.advanceTimersByTime(100);
			touch(target, 'touchstart', [[X, Y]]);
			hold();
			touch(target, 'touchend');
			mounted.contextmenu.open([TEST_ENTRY], X, Y);
			assert.isFalse(click_is_blocked());
		});
	});

	test('a touchcancel after the menu opened leaves it open, and a press outside closes it', () => {
		mount();
		longpress();
		touch(target, 'touchcancel');
		assert.isTrue(mounted.contextmenu.opened);

		target.dispatchEvent(create_mouse_event('mousedown'));
		assert.isFalse(mounted.contextmenu.opened);
	});

	// its CSS stops iOS from selecting text and showing callouts
	describe('the `contextmenu-pending` class', () => {
		test('is there from the start of the touch until the menu opens', () => {
			mount();
			assert.isFalse(is_pending());
			touch(target, 'touchstart', [[X, Y]]);
			assert.isTrue(is_pending());
			hold();
			assert.isFalse(is_pending());
		});

		test.each(['touchend', 'touchcancel'] as const)('goes on %s', (type) => {
			mount();
			touch(target, 'touchstart', [[X, Y]]);
			vi.advanceTimersByTime(200);
			assert.isTrue(is_pending());
			touch(target, type);
			assert.isFalse(is_pending());
		});

		test('goes when the touch scrolls', () => {
			mount();
			touch(target, 'touchstart', [[X, Y]]);
			touch(target, 'touchmove', [[X + CONTEXTMENU_LONGPRESS_MOVE_TOLERANCE_DEFAULT, Y]]);
			assert.isTrue(is_pending());
			touch(target, 'touchmove', [[X + CONTEXTMENU_LONGPRESS_MOVE_TOLERANCE_DEFAULT + 1, Y]]);
			assert.isFalse(is_pending());
		});

		test('is not there during a bypass', () => {
			mount();
			touch(target, 'touchstart', [[X, Y]]);
			touch(target, 'touchend');
			vi.advanceTimersByTime(100);
			touch(target, 'touchstart', [[X, Y]]);
			assert.isFalse(is_pending());
		});
	});

	// iOS shows its magnifier, selection, and callouts for a touch it isn't kept from
	describe('the default of a touchmove', () => {
		test('is prevented during a longpress, until the touch scrolls', () => {
			mount();
			touch(target, 'touchstart', [[X, Y]]);
			assert.isTrue(touch(target, 'touchmove', [[X + 5, Y]]).defaultPrevented);
			const scrolled = X + CONTEXTMENU_LONGPRESS_MOVE_TOLERANCE_DEFAULT + 1;
			assert.isFalse(touch(target, 'touchmove', [[scrolled, Y]]).defaultPrevented);
			// back near the start, the scroll goes on
			assert.isFalse(touch(target, 'touchmove', [[X + 5, Y]]).defaultPrevented);
		});

		test('is left with two fingers, which may zoom', () => {
			mount();
			touch(target, 'touchstart', [[X, Y]]);
			const event = touch(target, 'touchmove', [
				[X, Y],
				[X + 50, Y]
			]);
			assert.isFalse(event.defaultPrevented);
		});

		test('is left once the menu is open, which stays open', () => {
			mount();
			longpress();
			assert.isFalse(touch(target, 'touchmove', [[X + 5, Y]]).defaultPrevented);
			assert.isFalse(touch(target, 'touchmove', [[X + 100, Y + 100]]).defaultPrevented);
			assert.isTrue(mounted.contextmenu.opened);
		});

		test('is left without a touchstart', () => {
			mount();
			assert.isFalse(touch(target, 'touchmove', [[5, 0]]).defaultPrevented);
		});
	});
});
