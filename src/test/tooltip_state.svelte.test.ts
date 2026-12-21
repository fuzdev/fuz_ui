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
	TOOLTIP_OFFSET_DEFAULT
} from '#lib/tooltip_state.svelte.ts';
import { Popover } from '#lib/popover.svelte.ts';
import { stub_rect, stub_size, stub_matches } from './placement_test_helpers.ts';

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
			assert.strictEqual(state.offset, TOOLTIP_OFFSET_DEFAULT);
			assert.strictEqual(state.delay, TOOLTIP_DELAY_DEFAULT);
			assert.isFalse(state.label);
			assert.isFalse(state.disabled);
		});

		test('takes options', () => {
			state = new TooltipState({
				position: 'right',
				align: 'start',
				offset: '8px',
				delay: 100,
				label: true,
				disabled: true
			});
			assert.strictEqual(state.position, 'right');
			assert.strictEqual(state.align, 'start');
			assert.strictEqual(state.offset, '8px');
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
						`${state.visible} ${state.position} ${state.align} ${state.offset} ${state.delay} ${state.disabled}`
					);
				});
			});
			cleanups.push(stop);
			flushSync();
			const changes: Array<() => void> = [
				() => state.show(),
				() => (state.position = 'right'),
				() => (state.align = 'end'),
				() => (state.offset = '8px'),
				() => (state.delay = 0),
				() => (state.disabled = true)
			];
			for (const change of changes) {
				change();
				flushSync();
			}
			assert.deepStrictEqual(seen, [
				`false top center ${TOOLTIP_OFFSET_DEFAULT} ${TOOLTIP_DELAY_DEFAULT} false`,
				`true top center ${TOOLTIP_OFFSET_DEFAULT} ${TOOLTIP_DELAY_DEFAULT} false`,
				`true right center ${TOOLTIP_OFFSET_DEFAULT} ${TOOLTIP_DELAY_DEFAULT} false`,
				`true right end ${TOOLTIP_OFFSET_DEFAULT} ${TOOLTIP_DELAY_DEFAULT} false`,
				`true right end 8px ${TOOLTIP_DELAY_DEFAULT} false`,
				'true right end 8px 0 false',
				// disabling hides it
				'false right end 8px 0 true'
			]);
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
			els.trigger.focus();
			assert.isTrue(state.visible);
		});

		test('ignores other keys', () => {
			attach_both();
			state.show();
			press('Enter');
			assert.isTrue(state.visible);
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

		test('closes before a popover around it, which stays open', () => {
			const popover = new Popover();
			const popover_content = document.createElement('div');
			document.body.append(popover_content);
			cleanups.push(() => {
				popover.hide();
				popover_content.remove();
			});
			const popover_trigger = document.createElement('button');
			document.body.append(popover_trigger);
			cleanups.push(() => popover_trigger.remove());
			attach(popover.trigger()(popover_trigger));
			attach(popover.content()(popover_content));
			popover.show();
			popover_content.append(els.trigger);
			attach_both();
			els.trigger.focus();

			press('Escape', els.trigger);
			assert.isFalse(state.visible);
			assert.isTrue(popover.visible);

			press('Escape', els.trigger);
			assert.isFalse(popover.visible);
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
			state = new TooltipState({ offset: '4px' });
			attach_both();
			state.show();
			assert.strictEqual(els.content.style.position, 'fixed');
			assert.strictEqual(els.content.style.top, '246px');
			assert.strictEqual(els.content.style.left, '370px');
		});

		test('hidden, the content is not placed', () => {
			attach_both();
			assert.strictEqual(els.content.style.position, '');
		});

		test('content attached while visible is placed', () => {
			state = new TooltipState({ offset: '0' });
			attach(state.trigger(els.trigger));
			state.show();
			attach(state.content(els.content));
			assert.strictEqual(els.content.style.top, '250px');
		});

		test('hiding stops following the trigger', () => {
			state = new TooltipState({ offset: '0' });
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
			state = new TooltipState({ offset: '0' });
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

	const find_surface = (): HTMLElement | null => {
		const id = trigger.getAttribute('aria-describedby') ?? trigger.getAttribute('aria-labelledby');
		return id ? document.getElementById(id) : null;
	};

	beforeEach(() => {
		vi.useFakeTimers();
		now += 60_000;
		vi.setSystemTime(now);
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

	const attach = (attachment: ReturnType<typeof tooltip>, node: HTMLElement = trigger): void => {
		const cleanup = attachment(node);
		if (cleanup) cleanups.push(cleanup);
		flushSync();
	};

	test('mounts a hidden tooltip with the text, which describes the element', () => {
		attach(tooltip('saves the draft'));
		const surface = find_surface();
		assert.ok(surface);
		assert.strictEqual(surface.getAttribute('role'), 'tooltip');
		assert.strictEqual(surface.textContent, 'saves the draft');
		assert.isTrue(surface.hidden);
		assert.strictEqual(surface.parentElement, document.body);
		assert.strictEqual(trigger.getAttribute('aria-describedby'), surface.id);
	});

	test('with label, the tooltip names the element', () => {
		attach(tooltip('copy', { label: true }));
		const surface = find_surface();
		assert.ok(surface);
		assert.strictEqual(trigger.getAttribute('aria-labelledby'), surface.id);
		assert.isFalse(trigger.hasAttribute('aria-describedby'));
	});

	test('focus shows it and blur hides it', () => {
		attach(tooltip('copy'));
		const surface = find_surface();
		assert.ok(surface);
		trigger.focus();
		flushSync();
		assert.isFalse(surface.hidden);
		assert.strictEqual(surface.style.position, 'fixed');

		trigger.blur();
		flushSync();
		assert.isTrue(surface.hidden);
	});

	test('hover shows it after the delay option', () => {
		attach(tooltip('copy', { delay: 100 }));
		const surface = find_surface();
		assert.ok(surface);
		trigger.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
		vi.advanceTimersByTime(99);
		flushSync();
		assert.isTrue(surface.hidden);
		vi.advanceTimersByTime(1);
		flushSync();
		assert.isFalse(surface.hidden);
	});

	test('text from a function changes in place', () => {
		let text = $state('one reaction');
		attach(tooltip(() => text));
		const surface = find_surface();
		assert.ok(surface);
		assert.strictEqual(surface.textContent, 'one reaction');
		trigger.focus();

		text = 'two reactions';
		flushSync();
		assert.strictEqual(surface.textContent, 'two reactions');
		assert.isFalse(surface.hidden, 'still shown');
	});

	test('shown, it moves into the dialog its element is in', () => {
		const dialog = document.createElement('dialog');
		document.body.append(dialog);
		cleanups.push(() => dialog.remove());
		dialog.append(trigger);
		attach(tooltip('copy'));
		const surface = find_surface();
		assert.ok(surface);
		assert.strictEqual(surface.parentElement, document.body);

		trigger.focus();
		assert.strictEqual(surface.parentElement, dialog);
	});

	test('shown, it moves into the popover its element is in', () => {
		const popover = document.createElement('div');
		popover.setAttribute('popover', 'manual');
		document.body.append(popover);
		cleanups.push(() => popover.remove());
		popover.append(trigger);
		attach(tooltip('copy'));
		const surface = find_surface();
		assert.ok(surface);

		trigger.focus();
		assert.strictEqual(surface.parentElement, popover);
	});

	test('shown again outside the dialog, it moves back to the body', () => {
		const dialog = document.createElement('dialog');
		document.body.append(dialog);
		cleanups.push(() => dialog.remove());
		dialog.append(trigger);
		attach(tooltip('copy'));
		const surface = find_surface();
		assert.ok(surface);
		trigger.focus();
		assert.strictEqual(surface.parentElement, dialog);

		trigger.blur();
		document.body.append(trigger);
		trigger.focus();
		assert.strictEqual(surface.parentElement, document.body);
	});

	test('cleanup removes the tooltip and the reference', () => {
		const cleanup = tooltip('copy')(trigger);
		flushSync();
		const surface = find_surface();
		assert.ok(surface);

		cleanup?.();
		flushSync();
		assert.isFalse(surface.isConnected);
		assert.isFalse(trigger.hasAttribute('aria-describedby'));
	});
});
