// @vitest-environment jsdom

/**
 * Tests for `TooltipState` and the `tooltip` attachment: what shows and
 * hides a tooltip, its timing, Escape, the ARIA reference, and placement.
 *
 * @module
 */

import { describe, test, assert, vi, beforeEach, afterEach } from 'vitest';
import { flushSync } from 'svelte';

import {
	TooltipState,
	tooltip,
	TOOLTIP_DELAY_DEFAULT,
	TOOLTIP_HIDE_DELAY,
	TOOLTIP_WARM_DURATION,
	type TooltipProps
} from '#lib/tooltip_state.svelte.ts';
import { Popover } from '#lib/popover.svelte.ts';
import { stub_rect, stub_size, stub_matches } from './placement_test_helpers.ts';
import { mount_component, unmount_component } from './test_helpers.ts';
import TooltipPropsHarness from './TooltipPropsHarness.svelte';

interface TestElements {
	trigger: HTMLButtonElement;
	content: HTMLElement;
}

/**
 * A 40x20 trigger in the middle of the viewport and 100x50 content, since
 * jsdom lays nothing out. jsdom also never matches `:focus-visible`, so the
 * trigger's focus counts as the keyboard's unless a test says otherwise.
 */
const create_test_elements = (): TestElements => {
	const trigger = document.createElement('button');
	const content = document.createElement('span');
	document.body.append(trigger, content);
	stub_rect(trigger, { top: 300, left: 400, width: 40, height: 20 });
	stub_size(content, 100, 50);
	set_focus_visible(trigger, true);
	return { trigger, content };
};

/** Makes `element` match `:focus-visible` or not. */
const set_focus_visible = (element: Element, visible: boolean): void =>
	stub_matches(element, ':focus-visible', () => visible);

const pointer = (
	element: Element,
	type: 'pointerenter' | 'pointerleave' | 'pointerdown',
	pointerType = 'mouse'
): void => {
	element.dispatchEvent(new PointerEvent(type, { pointerType, bubbles: type === 'pointerdown' }));
};

/** Dispatches a bubbling, cancelable `keydown` from `target` and returns it. */
const press = (key: string, target: Element = document.body): KeyboardEvent => {
	const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
	target.dispatchEvent(event);
	return event;
};

// each test starts well past the last one's warm window
let now = Date.now();

describe('TooltipState', () => {
	let els: TestElements;
	let state: TooltipState;
	let cleanups: Array<() => void>;

	/**
	 * Registers an attachment's cleanup. Svelte's `on` adds pointer listeners
	 * in a microtask, which `flushSync` runs, so an event right after attaching
	 * is heard.
	 */
	const attach = (cleanup: (() => void) | void): void => {
		if (cleanup) cleanups.push(cleanup);
		flushSync();
	};

	/** Attaches both elements of a state, the test's own by default. */
	const attach_both = (s = state, e = els): void => {
		attach(s.trigger(e.trigger));
		attach(s.content(e.content));
	};

	beforeEach(() => {
		vi.useFakeTimers();
		now += 60_000;
		vi.setSystemTime(now);
		press('Tab'); // the last input, whatever the test before ended on
		els = create_test_elements();
		state = new TooltipState();
		cleanups = [];
	});

	afterEach(() => {
		state.hide();
		for (const cleanup of cleanups) cleanup();
		els.trigger.remove();
		els.content.remove();
		vi.useRealTimers();
	});

	describe('constructor', () => {
		test('defaults', () => {
			assert.isFalse(state.visible);
			assert.strictEqual(state.position, 'top');
			assert.strictEqual(state.align, 'center');
			assert.strictEqual(state.delay, TOOLTIP_DELAY_DEFAULT);
			assert.isFalse(state.label);
			assert.isFalse(state.disabled);
		});

		test('takes options', () => {
			state = new TooltipState({
				position: 'right',
				align: 'start',
				delay: 100,
				label: true,
				disabled: true
			});
			assert.strictEqual(state.position, 'right');
			assert.strictEqual(state.align, 'start');
			assert.strictEqual(state.delay, 100);
			assert.isTrue(state.label);
			assert.isTrue(state.disabled);
		});
	});

	describe('reactivity', () => {
		test('visible and the settings rerun what reads them', () => {
			const seen: Array<string> = [];
			const stop = $effect.root(() => {
				$effect(() => {
					seen.push(
						`${state.visible} ${state.position} ${state.align} ${state.delay} ${state.disabled}`
					);
				});
			});
			cleanups.push(stop);
			flushSync();
			const changes: Array<() => void> = [
				() => state.show(),
				() => (state.position = 'right'),
				() => (state.align = 'end'),
				() => (state.delay = 0),
				() => (state.disabled = true)
			];
			for (const change of changes) {
				change();
				flushSync();
			}
			assert.deepStrictEqual(seen, [
				`false top center ${TOOLTIP_DELAY_DEFAULT} false`,
				`true top center ${TOOLTIP_DELAY_DEFAULT} false`,
				`true right center ${TOOLTIP_DELAY_DEFAULT} false`,
				`true right end ${TOOLTIP_DELAY_DEFAULT} false`,
				'true right end 0 false',
				// disabling hides it
				'false right end 0 true'
			]);
		});

		test('an effect that shows it is not rerun by hiding it', () => {
			let runs = 0;
			const cleanup = $effect.root(() => {
				$effect(() => {
					runs++;
					state.show();
				});
			});
			cleanups.push(cleanup);
			flushSync();
			assert.isTrue(state.visible);
			state.hide();
			flushSync();
			assert.isFalse(state.visible);
			assert.strictEqual(runs, 1);
		});

		test('showing and hiding do not rerun the attachments', () => {
			let trigger_runs = 0;
			let content_runs = 0;
			const stop = $effect.root(() => {
				$effect(() => {
					trigger_runs++;
					return state.trigger(els.trigger);
				});
				$effect(() => {
					content_runs++;
					return state.content(els.content);
				});
			});
			cleanups.push(stop);
			flushSync();
			state.show();
			flushSync();
			state.position = 'bottom';
			state.hide();
			flushSync();
			assert.strictEqual(trigger_runs, 1);
			assert.strictEqual(content_runs, 1);
		});
	});

	describe('show and hide', () => {
		test('show and hide set visible, and repeat calls no-op', () => {
			state.show();
			assert.isTrue(state.visible);
			state.show();
			assert.isTrue(state.visible);
			state.hide();
			assert.isFalse(state.visible);
			state.hide();
			assert.isFalse(state.visible);
		});

		test('neither throws without attached elements', () => {
			assert.doesNotThrow(() => {
				state.show();
				state.hide();
			});
		});

		test('disabled blocks show, and setting it hides', () => {
			state.show();
			state.disabled = true;
			assert.isFalse(state.visible);
			state.show();
			assert.isFalse(state.visible);
			state.disabled = false;
			state.show();
			assert.isTrue(state.visible);
		});
	});

	describe('hover', () => {
		test('shows after the delay, not before', () => {
			attach_both();
			pointer(els.trigger, 'pointerenter');
			vi.advanceTimersByTime(TOOLTIP_DELAY_DEFAULT - 1);
			assert.isFalse(state.visible);
			vi.advanceTimersByTime(1);
			assert.isTrue(state.visible);
		});

		test('takes its own delay', () => {
			state = new TooltipState({ delay: 50 });
			attach_both();
			pointer(els.trigger, 'pointerenter');
			vi.advanceTimersByTime(50);
			assert.isTrue(state.visible);
		});

		test('a delay of zero shows at once', () => {
			state = new TooltipState({ delay: 0 });
			attach_both();
			pointer(els.trigger, 'pointerenter');
			assert.isTrue(state.visible);
		});

		test('leaving before the delay cancels it', () => {
			attach_both();
			pointer(els.trigger, 'pointerenter');
			vi.advanceTimersByTime(TOOLTIP_DELAY_DEFAULT - 1);
			pointer(els.trigger, 'pointerleave');
			vi.advanceTimersByTime(TOOLTIP_DELAY_DEFAULT);
			assert.isFalse(state.visible);
		});

		test('a touch shows nothing', () => {
			attach_both();
			pointer(els.trigger, 'pointerenter', 'touch');
			vi.advanceTimersByTime(TOOLTIP_DELAY_DEFAULT * 2);
			assert.isFalse(state.visible);
		});

		test('a pen shows it like a mouse', () => {
			attach_both();
			pointer(els.trigger, 'pointerenter', 'pen');
			vi.advanceTimersByTime(TOOLTIP_DELAY_DEFAULT);
			assert.isTrue(state.visible);
		});

		test('disabled, entering shows nothing', () => {
			state.disabled = true;
			attach_both();
			pointer(els.trigger, 'pointerenter');
			vi.advanceTimersByTime(TOOLTIP_DELAY_DEFAULT);
			assert.isFalse(state.visible);
		});

		test('hides a moment after the pointer leaves', () => {
			attach_both();
			state.show();
			pointer(els.trigger, 'pointerleave');
			vi.advanceTimersByTime(TOOLTIP_HIDE_DELAY - 1);
			assert.isTrue(state.visible, 'the pointer has time to reach the content');
			vi.advanceTimersByTime(1);
			assert.isFalse(state.visible);
		});

		test('stays while the pointer is on the content, and hides after it leaves', () => {
			attach_both();
			pointer(els.trigger, 'pointerenter');
			vi.advanceTimersByTime(TOOLTIP_DELAY_DEFAULT);
			pointer(els.trigger, 'pointerleave');
			pointer(els.content, 'pointerenter');
			vi.advanceTimersByTime(TOOLTIP_HIDE_DELAY * 10);
			assert.isTrue(state.visible);

			pointer(els.content, 'pointerleave');
			vi.advanceTimersByTime(TOOLTIP_HIDE_DELAY);
			assert.isFalse(state.visible);
		});

		test('coming back to the trigger from the content keeps it', () => {
			attach_both();
			state.show();
			pointer(els.content, 'pointerenter');
			pointer(els.content, 'pointerleave');
			pointer(els.trigger, 'pointerenter');
			vi.advanceTimersByTime(TOOLTIP_HIDE_DELAY * 10);
			assert.isTrue(state.visible);
		});

		test('has no timeout', () => {
			attach_both();
			pointer(els.trigger, 'pointerenter');
			vi.advanceTimersByTime(60_000);
			assert.isTrue(state.visible);
		});
	});

	describe('focus', () => {
		test("the keyboard's focus shows it at once, and blur hides it at once", () => {
			attach_both();
			els.trigger.focus();
			assert.isTrue(state.visible);
			els.trigger.blur();
			assert.isFalse(state.visible);
		});

		test("a pointer's focus shows nothing", () => {
			set_focus_visible(els.trigger, false);
			attach_both();
			els.trigger.focus();
			assert.isFalse(state.visible);
		});

		test('focus that a press brings shows nothing, even where it would be visible', () => {
			attach_both();
			pointer(document.body, 'pointerdown');
			els.trigger.focus();
			assert.isFalse(state.visible, 'like a text field clicked into');

			els.trigger.blur();
			press('Tab');
			els.trigger.focus();
			assert.isTrue(state.visible);
		});

		test('focus that Escape returns shows nothing', () => {
			attach_both();
			press('Escape');
			els.trigger.focus();
			assert.isFalse(state.visible, 'like the opener of a dialog it closed');
		});

		test('blur keeps it while the pointer is on the trigger, until that leaves', () => {
			attach_both();
			pointer(els.trigger, 'pointerenter');
			els.trigger.focus();
			els.trigger.blur();
			assert.isTrue(state.visible);

			pointer(els.trigger, 'pointerleave');
			vi.advanceTimersByTime(TOOLTIP_HIDE_DELAY);
			assert.isFalse(state.visible);
		});

		test('the pointer leaving keeps it while the trigger has focus', () => {
			attach_both();
			els.trigger.focus();
			pointer(els.trigger, 'pointerenter');
			pointer(els.trigger, 'pointerleave');
			vi.advanceTimersByTime(TOOLTIP_HIDE_DELAY * 10);
			assert.isTrue(state.visible);
		});

		test('focus moving within the trigger keeps it', () => {
			const group = document.createElement('div');
			const first = document.createElement('button');
			const second = document.createElement('button');
			group.append(first, second);
			document.body.append(group);
			cleanups.push(() => group.remove());
			stub_rect(group, { top: 300, left: 400, width: 80, height: 20 });
			set_focus_visible(first, true);
			set_focus_visible(second, true);
			attach(state.trigger(group));
			attach(state.content(els.content));

			first.focus();
			assert.isTrue(state.visible);
			second.focus();
			assert.isTrue(state.visible);
			second.blur();
			assert.isFalse(state.visible);
		});
	});

	describe('pressing the trigger', () => {
		test('a press hides it, and it stays hidden while the pointer stays', () => {
			attach_both();
			pointer(els.trigger, 'pointerenter');
			vi.advanceTimersByTime(TOOLTIP_DELAY_DEFAULT);
			assert.isTrue(state.visible);
			pointer(els.trigger, 'pointerdown');
			assert.isFalse(state.visible);
			vi.advanceTimersByTime(TOOLTIP_DELAY_DEFAULT * 4);
			assert.isFalse(state.visible);
		});

		test('a press cancels one about to show', () => {
			attach_both();
			pointer(els.trigger, 'pointerenter');
			pointer(els.trigger, 'pointerdown');
			vi.advanceTimersByTime(TOOLTIP_DELAY_DEFAULT);
			assert.isFalse(state.visible);
		});

		test('leaving and entering again shows it again', () => {
			attach_both();
			pointer(els.trigger, 'pointerenter');
			pointer(els.trigger, 'pointerdown');
			pointer(els.trigger, 'pointerleave');
			vi.advanceTimersByTime(TOOLTIP_WARM_DURATION);
			pointer(els.trigger, 'pointerenter');
			vi.advanceTimersByTime(TOOLTIP_DELAY_DEFAULT);
			assert.isTrue(state.visible);
		});

		test("the keyboard's activation hides it", () => {
			attach_both();
			els.trigger.focus();
			els.trigger.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }));
			assert.isFalse(state.visible);
		});

		test("a pointer's click leaves it to the press", () => {
			attach_both();
			els.trigger.focus();
			els.trigger.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
			assert.isTrue(state.visible, 'a text field shown by its focus stays through the click');
		});

		test('a listener that swallows the click first does not keep it open', () => {
			// attached first, like `Popover.trigger` on the same element
			const swallow = (e: Event): void => e.stopImmediatePropagation();
			els.trigger.addEventListener('click', swallow);
			els.trigger.addEventListener('pointerdown', swallow);
			attach_both();

			els.trigger.focus();
			els.trigger.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }));
			assert.isFalse(state.visible);

			state.show();
			pointer(els.trigger, 'pointerdown');
			assert.isFalse(state.visible);
		});
	});

	describe('Escape', () => {
		test('hides it and prevents the default, leaving the focus alone', () => {
			attach_both();
			els.trigger.focus();
			const event = press('Escape', els.trigger);
			assert.isFalse(state.visible);
			assert.isTrue(event.defaultPrevented, 'enclosing layers skip a handled Escape');
			assert.strictEqual(document.activeElement, els.trigger);
		});

		test('then it stays hidden until the focus or the pointer returns', () => {
			attach_both();
			els.trigger.focus();
			pointer(els.trigger, 'pointerenter');
			press('Escape', els.trigger);
			vi.advanceTimersByTime(TOOLTIP_DELAY_DEFAULT * 4);
			assert.isFalse(state.visible);

			els.trigger.blur();
			press('Tab');
			els.trigger.focus();
			assert.isTrue(state.visible);
		});

		test('ignores other keys', () => {
			attach_both();
			state.show();
			press('Enter');
			assert.isTrue(state.visible);
		});

		test('leaves an Escape that cancels an IME composition', () => {
			attach_both();
			state.show();
			const event = new KeyboardEvent('keydown', {
				key: 'Escape',
				isComposing: true,
				bubbles: true,
				cancelable: true
			});
			document.body.dispatchEvent(event);
			assert.isTrue(state.visible);
			assert.isFalse(event.defaultPrevented);
		});

		test('leaves an Escape another listener already handled', () => {
			attach_both();
			state.show();
			const handled = (e: KeyboardEvent): void => e.preventDefault();
			window.addEventListener('keydown', handled, true);
			cleanups.push(() => window.removeEventListener('keydown', handled, true));

			press('Escape');
			assert.isTrue(state.visible);
		});

		test('listens only while visible', () => {
			attach_both();
			state.show();
			state.hide();
			assert.isFalse(press('Escape').defaultPrevented);
		});

		test('goes on to close a popover around it', () => {
			const popover = new Popover();
			const popover_content = document.createElement('div');
			popover_content.setAttribute('popover', 'manual'); // jsdom has no Popover API to set it for
			document.body.append(popover_content);
			cleanups.push(() => {
				popover.hide();
				popover_content.remove();
			});
			const popover_trigger = document.createElement('button');
			stub_rect(popover_trigger, { top: 300, left: 400, width: 40, height: 20 });
			document.body.append(popover_trigger);
			cleanups.push(() => popover_trigger.remove());
			attach(popover.trigger(popover_trigger));
			attach(popover.content(popover_content));
			popover.show();
			popover_content.append(els.trigger);
			attach_both();
			els.trigger.focus();

			const event = press('Escape', els.trigger);
			assert.isFalse(state.visible);
			assert.isFalse(popover.visible);
			assert.isTrue(event.defaultPrevented, 'the popover took it, so no layer past it does');
		});

		test('is left alone while the trigger is out of view', () => {
			attach_both();
			stub_rect(els.trigger, { top: -100, left: 400, width: 40, height: 20 });
			state.show();
			assert.strictEqual(els.content.style.visibility, 'hidden');
			assert.isFalse(press('Escape').defaultPrevented);
			assert.isTrue(state.visible);
		});

		describe('with a modal open', () => {
			let dialog: HTMLDialogElement;

			beforeEach(() => {
				dialog = document.createElement('dialog');
				document.body.append(dialog);
				// jsdom never matches `:modal`; other selectors resolve as usual
				vi.spyOn(document, 'querySelector').mockImplementation((selector: string) =>
					selector === ':modal' ? dialog : (document.querySelectorAll(selector)[0] ?? null)
				);
			});

			afterEach(() => {
				vi.restoreAllMocks();
				dialog.remove();
			});

			test('a tooltip outside the modal leaves Escape to it', () => {
				attach_both();
				state.show();
				const event = press('Escape', dialog);
				assert.isTrue(state.visible);
				assert.isFalse(event.defaultPrevented, "the modal's close request stays intact");
			});

			test('a tooltip inside the modal closes first', () => {
				dialog.append(els.trigger);
				attach_both();
				state.show();
				const event = press('Escape', els.trigger);
				assert.isFalse(state.visible);
				assert.isTrue(event.defaultPrevented);
			});

			test('with a second modal over the first, a tooltip in it closes first', () => {
				const second = document.createElement('dialog');
				document.body.append(second);
				cleanups.push(() => second.remove());
				second.append(els.trigger);
				// `document.querySelector` finds the first one, underneath
				const { closest } = els.trigger;
				els.trigger.closest = (s: string) =>
					s === ':modal' ? second : closest.call(els.trigger, s);
				attach_both();
				state.show();
				const event = press('Escape', els.trigger);
				assert.isFalse(state.visible);
				assert.isTrue(event.defaultPrevented);
			});
		});
	});

	describe('several tooltips', () => {
		let other_els: TestElements;
		let other: TooltipState;

		beforeEach(() => {
			other_els = create_test_elements();
			other = new TooltipState();
			attach_both();
			attach_both(other, other_els);
		});

		afterEach(() => {
			other.hide();
			other_els.trigger.remove();
			other_els.content.remove();
		});

		test('one shows at a time', () => {
			state.show();
			other.show();
			assert.isFalse(state.visible);
			assert.isTrue(other.visible);
		});

		test('the next shows at once while one is visible', () => {
			pointer(els.trigger, 'pointerenter');
			vi.advanceTimersByTime(TOOLTIP_DELAY_DEFAULT);
			pointer(els.trigger, 'pointerleave');
			pointer(other_els.trigger, 'pointerenter');
			assert.isTrue(other.visible);
			assert.isFalse(state.visible);
		});

		test('the next shows at once just after one hides', () => {
			state.show();
			state.hide();
			vi.advanceTimersByTime(TOOLTIP_WARM_DURATION - 1);
			pointer(other_els.trigger, 'pointerenter');
			assert.isTrue(other.visible);
		});

		test('once the warmth has passed the delay is back', () => {
			state.show();
			state.hide();
			vi.advanceTimersByTime(TOOLTIP_WARM_DURATION);
			pointer(other_els.trigger, 'pointerenter');
			assert.isFalse(other.visible);
			vi.advanceTimersByTime(TOOLTIP_DELAY_DEFAULT);
			assert.isTrue(other.visible);
		});

		test('focus on another moves the tooltip there', () => {
			els.trigger.focus();
			other_els.trigger.focus();
			assert.isFalse(state.visible);
			assert.isTrue(other.visible);
		});
	});

	describe('ARIA', () => {
		test('the content gets the tooltip role and an id', () => {
			attach_both();
			assert.strictEqual(els.content.getAttribute('role'), 'tooltip');
			assert.ok(els.content.id);
		});

		test('the content keeps a role and an id of its own', () => {
			els.content.setAttribute('role', 'status');
			els.content.id = 'own';
			attach_both();
			assert.strictEqual(els.content.getAttribute('role'), 'status');
			assert.strictEqual(els.content.id, 'own');
		});

		test('describes the trigger, hidden or shown', () => {
			attach_both();
			assert.strictEqual(els.trigger.getAttribute('aria-describedby'), els.content.id);
			assert.isFalse(els.trigger.hasAttribute('aria-labelledby'));
			state.show();
			state.hide();
			assert.strictEqual(els.trigger.getAttribute('aria-describedby'), els.content.id);
		});

		test('with label, names the trigger', () => {
			state = new TooltipState({ label: true });
			attach_both();
			assert.strictEqual(els.trigger.getAttribute('aria-labelledby'), els.content.id);
			assert.isFalse(els.trigger.hasAttribute('aria-describedby'));
		});

		test("with label, an aria-label stays as the trigger's name without the tooltip", () => {
			state = new TooltipState({ label: true });
			els.trigger.setAttribute('aria-label', 'copy');
			attach_both();
			assert.strictEqual(els.trigger.getAttribute('aria-labelledby'), els.content.id);
			assert.strictEqual(els.trigger.getAttribute('aria-label'), 'copy');

			for (const cleanup of cleanups.splice(0)) cleanup();
			assert.isFalse(els.trigger.hasAttribute('aria-labelledby'));
			assert.strictEqual(els.trigger.getAttribute('aria-label'), 'copy');
		});

		test('links whichever element attaches first', () => {
			attach(state.content(els.content));
			assert.isFalse(els.trigger.hasAttribute('aria-describedby'));
			attach(state.trigger(els.trigger));
			assert.strictEqual(els.trigger.getAttribute('aria-describedby'), els.content.id);
		});

		test("keeps the trigger's other descriptions, and leaves them on cleanup", () => {
			els.trigger.setAttribute('aria-describedby', 'hint error');
			attach(state.trigger(els.trigger));
			const content_cleanup = state.content(els.content);
			assert.strictEqual(
				els.trigger.getAttribute('aria-describedby'),
				`hint error ${els.content.id}`
			);

			content_cleanup?.();
			assert.strictEqual(els.trigger.getAttribute('aria-describedby'), 'hint error');
		});

		test('cleanup of either removes the reference', () => {
			const trigger_cleanup = state.trigger(els.trigger);
			attach(state.content(els.content));
			trigger_cleanup?.();
			assert.isFalse(els.trigger.hasAttribute('aria-describedby'));
		});
	});

	describe('placement', () => {
		test('shown, the content sits above the trigger', () => {
			attach_both();
			state.show();
			assert.strictEqual(els.content.style.position, 'fixed');
			assert.strictEqual(els.content.style.top, '250px');
			assert.strictEqual(els.content.style.left, '370px');
		});

		test('hidden, the content is not placed', () => {
			attach_both();
			assert.strictEqual(els.content.style.position, '');
		});

		test('content attached while visible is placed', () => {
			attach(state.trigger(els.trigger));
			state.show();
			attach(state.content(els.content));
			assert.strictEqual(els.content.style.top, '250px');
		});

		test('hiding stops following the trigger', () => {
			attach_both();
			state.show();
			state.hide();
			stub_rect(els.trigger, { top: 100, left: 100, width: 40, height: 20 });
			vi.advanceTimersByTime(100);
			assert.strictEqual(els.content.style.top, '250px');
		});

		test('hiding takes it out of the top layer', () => {
			const hide_popover = vi.fn();
			els.content.showPopover = vi.fn();
			els.content.hidePopover = hide_popover;
			let open = false;
			stub_matches(els.content, ':popover-open', () => open);
			attach_both();
			state.show();
			open = true;
			state.hide();
			assert.strictEqual(hide_popover.mock.calls.length, 1);
		});
	});

	describe('cleanup', () => {
		test('trigger cleanup hides it and stops listening', () => {
			const trigger_cleanup = state.trigger(els.trigger);
			attach(state.content(els.content));
			pointer(els.trigger, 'pointerenter');
			vi.advanceTimersByTime(TOOLTIP_DELAY_DEFAULT);
			assert.isTrue(state.visible);
			trigger_cleanup?.();
			assert.isFalse(state.visible);
			vi.advanceTimersByTime(TOOLTIP_WARM_DURATION);

			pointer(els.trigger, 'pointerenter');
			vi.advanceTimersByTime(TOOLTIP_DELAY_DEFAULT);
			els.trigger.focus();
			assert.isFalse(state.visible);
		});

		test('a stale trigger cleanup leaves the newer trigger alone', () => {
			const replacement = document.createElement('button');
			document.body.append(replacement);
			cleanups.push(() => replacement.remove());
			const stale_cleanup = state.trigger(els.trigger);
			attach(state.trigger(replacement));
			attach(state.content(els.content));
			state.show();

			stale_cleanup?.();
			assert.isTrue(state.visible);
			assert.strictEqual(replacement.getAttribute('aria-describedby'), els.content.id);
		});

		test('content cleanup hides it, so it takes no Escape with nothing shown', () => {
			attach(state.trigger(els.trigger));
			const content_cleanup = state.content(els.content);
			flushSync();
			state.show();
			assert.isTrue(state.visible);

			content_cleanup?.();
			assert.isFalse(state.visible);
			assert.isFalse(press('Escape').defaultPrevented);
		});

		test('a stale content cleanup leaves the newer content shown', () => {
			const replacement = document.createElement('span');
			document.body.append(replacement);
			cleanups.push(() => replacement.remove());
			attach(state.trigger(els.trigger));
			const stale_cleanup = state.content(els.content);
			attach(state.content(replacement));
			state.show();

			stale_cleanup?.();
			assert.isTrue(state.visible);
			assert.strictEqual(els.trigger.getAttribute('aria-describedby'), replacement.id);
		});

		test('content that replaces a shown one takes its place', () => {
			const replacement = document.createElement('span');
			document.body.append(replacement);
			cleanups.push(() => replacement.remove());
			stub_size(replacement, 100, 50);
			attach_both();
			state.show();
			assert.strictEqual(els.content.style.top, '250px');

			attach(state.content(replacement));
			assert.strictEqual(replacement.style.top, '250px', 'the newer content is placed');
			assert.strictEqual(els.trigger.getAttribute('aria-describedby'), replacement.id);

			// only the newer one follows the trigger
			stub_rect(els.trigger, { top: 500, left: 400, width: 40, height: 20 });
			vi.advanceTimersByTime(100);
			assert.strictEqual(replacement.style.top, '450px');
			assert.strictEqual(els.content.style.top, '250px');
		});
	});
});

describe('tooltip', () => {
	let trigger: HTMLButtonElement;
	let cleanups: Array<() => void>;

	/** The surface `tooltip` mounted for the trigger, once it has: the last one in the document. */
	const find_surface = (): HTMLElement | null => {
		const surfaces = document.querySelectorAll<HTMLElement>('[role="tooltip"]');
		return surfaces[surfaces.length - 1] ?? null;
	};

	beforeEach(() => {
		vi.useFakeTimers();
		now += 60_000;
		vi.setSystemTime(now);
		press('Tab'); // the last input, whatever the test before ended on
		trigger = document.createElement('button');
		document.body.append(trigger);
		stub_rect(trigger, { top: 300, left: 400, width: 40, height: 20 });
		set_focus_visible(trigger, true);
		cleanups = [];
	});

	afterEach(() => {
		for (const cleanup of cleanups) cleanup();
		trigger.remove();
		vi.useRealTimers();
	});

	/** Does what spreading the props on `node` does: sets the attributes and runs the attachment. */
	const spread = (props: TooltipProps, node: HTMLElement = trigger): (() => void) => {
		const stops: Array<() => void> = [
			$effect.root(() => {
				$effect(() => {
					for (const [name, value] of Object.entries(props)) {
						if (value) {
							node.setAttribute(name, value as string);
						} else {
							node.removeAttribute(name);
						}
					}
				});
			})
		];
		for (const key of Object.getOwnPropertySymbols(props)) {
			const cleanup = props[key]!(node);
			if (cleanup) stops.push(cleanup);
		}
		flushSync();
		const stop = (): void => {
			for (const s of stops.splice(0)) s();
		};
		cleanups.push(stop);
		return stop;
	};

	const hover = (): void => {
		trigger.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
	};

	describe('the props', () => {
		test('carry the text as the description, and one attachment', () => {
			const props = tooltip('saves the draft');
			assert.deepStrictEqual(Object.entries(props), [['aria-description', 'saves the draft']]);
			assert.strictEqual(Object.getOwnPropertySymbols(props).length, 1);
		});

		test('with label, carry the text as the name', () => {
			const props = tooltip('copy', { label: true });
			assert.deepStrictEqual(Object.entries(props), [['aria-label', 'copy']]);
		});

		test('carry the text of a function as it is when read', () => {
			let text = 'now';
			const props = tooltip(() => text);
			assert.strictEqual(props['aria-description'], 'now');
			text = 'later';
			assert.strictEqual(props['aria-description'], 'later');
		});

		test('an empty string gives no props', () => {
			const props = tooltip('');
			assert.deepStrictEqual(Object.entries(props), []);
			assert.strictEqual(Object.getOwnPropertySymbols(props).length, 0);
		});

		test('each call has its own attachment key', () => {
			const [a] = Object.getOwnPropertySymbols(tooltip('a'));
			const [b] = Object.getOwnPropertySymbols(tooltip('a'));
			assert.notStrictEqual(a, b);
		});
	});

	test('mounts nothing until the pointer or the focus arrives', () => {
		spread(tooltip('saves the draft'));
		assert.isNull(find_surface());
		assert.isFalse(trigger.hasAttribute('aria-describedby'));
	});

	test('the pointer arriving mounts the surface, hidden until the delay', () => {
		spread(tooltip('saves the draft', { delay: 100 }));
		hover();
		flushSync();
		const surface = find_surface();
		assert.ok(surface);
		assert.strictEqual(surface.textContent, 'saves the draft');
		assert.strictEqual(surface.parentElement, document.body);
		assert.isTrue(surface.hidden);

		vi.advanceTimersByTime(99);
		flushSync();
		assert.isTrue(surface.hidden);
		vi.advanceTimersByTime(1);
		flushSync();
		assert.isFalse(surface.hidden);
		assert.strictEqual(surface.style.position, 'fixed');
	});

	test('the surface is hidden from assistive technology, and the trigger references nothing', () => {
		spread(tooltip('saves the draft'));
		trigger.focus();
		flushSync();
		const surface = find_surface();
		assert.ok(surface);
		assert.strictEqual(surface.getAttribute('aria-hidden'), 'true');
		assert.isFalse(trigger.hasAttribute('aria-describedby'));
		assert.isFalse(trigger.hasAttribute('aria-labelledby'));
	});

	test('focus shows it and blur hides it', () => {
		spread(tooltip('copy'));
		trigger.focus();
		flushSync();
		const surface = find_surface();
		assert.ok(surface);
		assert.isFalse(surface.hidden);
		assert.strictEqual(surface.style.position, 'fixed');

		trigger.blur();
		flushSync();
		assert.isTrue(surface.hidden);
	});

	test('mounts one surface, however often the pointer returns', () => {
		spread(tooltip('copy', { delay: 0 }));
		hover();
		flushSync();
		trigger.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
		vi.advanceTimersByTime(TOOLTIP_HIDE_DELAY);
		hover();
		flushSync();
		assert.strictEqual(document.querySelectorAll('[role="tooltip"]').length, 1);
	});

	test('text from a function changes in place, on the element and the surface', () => {
		let text = $state('one reaction');
		spread(tooltip(() => text));
		assert.strictEqual(trigger.getAttribute('aria-description'), 'one reaction');
		trigger.focus();
		flushSync();
		const surface = find_surface();
		assert.ok(surface);
		assert.strictEqual(surface.textContent, 'one reaction');

		text = 'two reactions';
		flushSync();
		assert.strictEqual(trigger.getAttribute('aria-description'), 'two reactions');
		assert.strictEqual(surface.textContent, 'two reactions');
		assert.isFalse(surface.hidden, 'still shown');
	});

	test('shown, it moves into the dialog its element is in', () => {
		const dialog = document.createElement('dialog');
		document.body.append(dialog);
		cleanups.push(() => dialog.remove());
		dialog.append(trigger);
		spread(tooltip('copy'));

		trigger.focus();
		flushSync();
		const surface = find_surface();
		assert.ok(surface);
		assert.strictEqual(surface.parentElement, dialog);
	});

	test('shown, it moves into the popover its element is in', () => {
		const popover = document.createElement('div');
		popover.setAttribute('popover', 'manual');
		document.body.append(popover);
		cleanups.push(() => popover.remove());
		popover.append(trigger);
		spread(tooltip('copy'));

		trigger.focus();
		flushSync();
		const surface = find_surface();
		assert.ok(surface);
		assert.strictEqual(surface.parentElement, popover);
	});

	test('the last element of a dialog or popover is still its last', () => {
		const popover = document.createElement('div');
		popover.setAttribute('popover', 'manual');
		const last = document.createElement('p');
		document.body.append(popover);
		cleanups.push(() => popover.remove());
		popover.append(trigger, last);
		spread(tooltip('copy'));

		trigger.focus();
		flushSync();
		const surface = find_surface();
		assert.ok(surface);
		assert.strictEqual(surface.parentElement, popover);
		assert.strictEqual(popover.lastElementChild, last);

		// the content changes between two showings, leaving the surface at the end
		trigger.blur();
		last.remove();
		trigger.focus();
		flushSync();
		assert.strictEqual(surface.parentElement, popover);
		assert.strictEqual(popover.lastElementChild, trigger);
	});

	test('shown again outside the dialog, it moves back to the body', () => {
		const dialog = document.createElement('dialog');
		document.body.append(dialog);
		cleanups.push(() => dialog.remove());
		dialog.append(trigger);
		spread(tooltip('copy'));
		trigger.focus();
		flushSync();
		const surface = find_surface();
		assert.ok(surface);
		assert.strictEqual(surface.parentElement, dialog);

		trigger.blur();
		document.body.append(trigger);
		trigger.focus();
		flushSync();
		assert.strictEqual(surface.parentElement, document.body);
	});

	test('cleanup removes the surface and stops listening, leaving the text on the element', () => {
		const stop = spread(tooltip('copy'));
		trigger.focus();
		flushSync();
		const surface = find_surface();
		assert.ok(surface);

		stop();
		flushSync();
		assert.isFalse(surface.isConnected);
		assert.strictEqual(trigger.getAttribute('aria-description'), 'copy');
		trigger.blur();
		trigger.focus();
		flushSync();
		assert.isNull(find_surface());
	});

	test('a touch mounts nothing', () => {
		spread(tooltip('copy'));
		trigger.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch' }));
		flushSync();
		assert.isNull(find_surface());
	});

	test('disabled, it mounts nothing', () => {
		spread(tooltip('copy', { disabled: true }));
		hover();
		trigger.focus();
		flushSync();
		assert.isNull(find_surface());
		assert.strictEqual(trigger.getAttribute('aria-description'), 'copy', 'the text stays');
	});

	test('a `disabled` getter is followed in place', () => {
		let open = $state(false);
		const props = tooltip('copy', {
			get disabled() {
				return open;
			}
		});
		spread(props);
		trigger.focus();
		flushSync();
		const surface = find_surface();
		assert.ok(surface);
		assert.isFalse(surface.hidden);

		open = true;
		flushSync();
		assert.isTrue(surface.hidden);
		trigger.blur();
		trigger.focus();
		flushSync();
		assert.isTrue(surface.hidden);

		open = false;
		flushSync();
		trigger.blur();
		trigger.focus();
		flushSync();
		assert.isFalse(surface.hidden);
		assert.strictEqual(find_surface(), surface, 'the same surface throughout');
	});

	test('a function returning no text gives no attribute and no tooltip, until it has some', () => {
		let text = $state('');
		const props = tooltip(() => text, { delay: 0 });
		assert.isUndefined(props['aria-description'], 'nothing for the server render');
		spread(props);
		assert.isFalse(trigger.hasAttribute('aria-description'));
		hover();
		flushSync();
		assert.isNull(find_surface());

		text = 'now there is';
		flushSync();
		assert.strictEqual(trigger.getAttribute('aria-description'), 'now there is');
		hover();
		flushSync();
		const surface = find_surface();
		assert.ok(surface);
		assert.isFalse(surface.hidden);

		text = '';
		flushSync();
		assert.isFalse(trigger.hasAttribute('aria-description'));
		assert.isTrue(surface.hidden, 'hidden once the text is gone');
	});

	test('cleanup before any surface is mounted is fine', () => {
		const stop = spread(tooltip(() => 'copy'));
		assert.doesNotThrow(stop);
	});
});

describe('tooltip, spread in a component', () => {
	let mounted: ReturnType<typeof mount_component> | undefined;

	beforeEach(() => {
		vi.useFakeTimers();
		now += 60_000;
		vi.setSystemTime(now);
		press('Tab'); // the last input, whatever the test before ended on
	});

	afterEach(async () => {
		if (mounted) await unmount_component(mounted.instance, mounted.container);
		mounted = undefined;
		flushSync();
		vi.useRealTimers();
	});

	const find_button = (): HTMLButtonElement => {
		const button = mounted!.container.querySelector<HTMLButtonElement>('button.spread');
		assert.ok(button);
		return button;
	};

	const hover = (button: HTMLElement): void => {
		button.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
		flushSync();
	};

	const shown_texts = (): Array<string | null> =>
		[...document.querySelectorAll<HTMLElement>('[role="tooltip"]')]
			.filter((surface) => !surface.hidden)
			.map((surface) => surface.textContent);

	test('the element gets the text and shows the tooltip', () => {
		mounted = mount_component(TooltipPropsHarness, { text: 'copy' });
		flushSync();
		const button = find_button();
		assert.strictEqual(button.getAttribute('aria-description'), 'copy');
		hover(button);
		assert.deepStrictEqual(shown_texts(), ['copy']);
	});

	test('text that changes replaces the tooltip, with none left behind', () => {
		const props = $state({ text: 'copy' });
		mounted = mount_component(TooltipPropsHarness, props);
		flushSync();
		const button = find_button();
		hover(button);
		assert.deepStrictEqual(shown_texts(), ['copy']);

		props.text = 'copied';
		flushSync();
		assert.strictEqual(button.getAttribute('aria-description'), 'copied');
		assert.deepStrictEqual(shown_texts(), [], 'the old one is hidden with its attachment');
		assert.strictEqual(document.querySelectorAll('[role="tooltip"]').length, 0);

		hover(button);
		assert.deepStrictEqual(shown_texts(), ['copied']);
	});

	test('another attribute of the element changing leaves the tooltip shown', () => {
		const props = $state({ text: 'copy', on: false });
		mounted = mount_component(TooltipPropsHarness, props);
		flushSync();
		const button = find_button();
		hover(button);
		assert.deepStrictEqual(shown_texts(), ['copy']);

		props.on = true;
		flushSync();
		assert.strictEqual(button.dataset.on, 'true');
		assert.deepStrictEqual(shown_texts(), ['copy'], 'the attachment was not run again');
	});

	test('text from a function changes in place, still shown', () => {
		let text = $state('one');
		mounted = mount_component(TooltipPropsHarness, { text_fn: () => text });
		flushSync();
		const button = find_button();
		hover(button);
		assert.deepStrictEqual(shown_texts(), ['one']);

		text = 'two';
		flushSync();
		assert.strictEqual(button.getAttribute('aria-description'), 'two');
		assert.deepStrictEqual(shown_texts(), ['two']);
	});

	test('text from a function stays current when the spread is evaluated again', () => {
		let text = $state('one');
		const props = $state({ text_fn: () => text, label: false });
		mounted = mount_component(TooltipPropsHarness, props);
		flushSync();
		const button = find_button();
		text = 'two';
		flushSync();
		assert.strictEqual(button.getAttribute('aria-description'), 'two');

		// the spread's first text is `one` again, which Svelte sees no change in
		text = 'one';
		props.text_fn = () => text;
		flushSync();
		assert.strictEqual(button.getAttribute('aria-description'), 'one');
		text = 'three';
		flushSync();
		assert.strictEqual(button.getAttribute('aria-description'), 'three', 'still its own');
	});

	test("an attribute of the element's own wins, even one that starts as the same text", () => {
		let text = $state('mine');
		mounted = mount_component(TooltipPropsHarness, { text_fn: () => text });
		flushSync();
		const own = mounted.container.querySelector('button.own');
		assert.ok(own);
		assert.strictEqual(own.getAttribute('aria-label'), 'mine');
		text = 'theirs';
		flushSync();
		assert.strictEqual(own.getAttribute('aria-label'), 'mine');
	});

	test('switching `label` leaves one attribute, over text that started empty', () => {
		let text = $state('');
		const props = $state({ text_fn: () => text, label: true });
		mounted = mount_component(TooltipPropsHarness, props);
		flushSync();
		const button = find_button();
		text = 'filled in';
		flushSync();
		assert.strictEqual(button.getAttribute('aria-label'), 'filled in');
		props.label = false;
		flushSync();
		assert.isFalse(button.hasAttribute('aria-label'));
		assert.strictEqual(button.getAttribute('aria-description'), 'filled in');
	});

	test('shown and torn down in one flush, it takes no Escape', () => {
		const props = $state({ text: 'copy' });
		mounted = mount_component(TooltipPropsHarness, props);
		flushSync();
		const button = find_button();
		stub_rect(button, { top: 300, left: 400, width: 40, height: 20 });
		props.text = 'copied';
		button.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
		flushSync();
		assert.deepStrictEqual(shown_texts(), []);
		assert.isFalse(press('Escape').defaultPrevented);
	});

	test('unmounting removes the surface', async () => {
		mounted = mount_component(TooltipPropsHarness, { text: 'copy' });
		flushSync();
		hover(find_button());
		assert.strictEqual(document.querySelectorAll('[role="tooltip"]').length, 1);

		const unmounted = unmount_component(mounted.instance, mounted.container);
		mounted = undefined;
		flushSync();
		// at once, not once the unmount has settled
		assert.strictEqual(document.querySelectorAll('[role="tooltip"]').length, 0);
		await unmounted;
	});
});
