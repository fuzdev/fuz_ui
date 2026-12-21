// @vitest-environment jsdom

/**
 * Tests for the `Popover` state class — visibility, attachments, outside click, and ARIA.
 * Placement itself is tested in `anchor_placement.test.ts`; these check the
 * content is held against the trigger.
 *
 * @module
 */

import { describe, test, assert, vi, beforeEach, afterEach } from 'vitest';
import { flushSync } from 'svelte';

import { Popover } from '#lib/popover.svelte.ts';
import type { Position } from '#lib/position_helpers.ts';
import { stub_rect, stub_size, next_frame } from './placement_test_helpers.ts';

// --- test helpers ---

interface TestElements {
	container: HTMLElement;
	trigger: HTMLElement;
	content: HTMLElement;
}

/**
 * Creates a wrapper with trigger and content children appended to
 * `document.body`: a 40x20 trigger in the middle of the viewport and 100x50
 * content, since jsdom lays nothing out.
 */
const create_test_elements = (): TestElements => {
	const container = document.createElement('div');
	const trigger = document.createElement('button');
	const content = document.createElement('div');
	container.append(trigger, content);
	document.body.appendChild(container);
	stub_rect(trigger, { top: 300, left: 400, width: 40, height: 20 });
	stub_size(content, 100, 50);
	return { container, trigger, content };
};

/** Dispatches a click on `document` with the given node as `event.target`. */
const dispatch_outside_click = (target: Node = document.body): void => {
	const event = new Event('click', { bubbles: true, cancelable: true });
	Object.defineProperty(event, 'target', { value: target });
	document.dispatchEvent(event);
};

/** Asserts a single inline style property value. */
const assert_style = (el: HTMLElement, prop: string, expected: string): void => {
	assert.strictEqual(
		el.style.getPropertyValue(prop),
		expected,
		`style '${prop}' should be '${expected}'`
	);
};

describe('Popover', () => {
	let els: TestElements;
	let popover: Popover;
	let cleanups: Array<() => void>;

	/** Registers an attachment cleanup for automatic teardown. */
	const attach = (cleanup: (() => void) | void): void => {
		if (cleanup) cleanups.push(cleanup);
	};

	/** Runs and removes the most recently registered cleanup. */
	const detach_last = (): void => {
		cleanups.pop()?.();
	};

	beforeEach(() => {
		els = create_test_elements();
		popover = new Popover();
		cleanups = [];
	});

	afterEach(() => {
		for (const fn of cleanups) fn();
		// a visible popover keeps its document listeners — hide so none outlive the test
		popover.hide();
		els.container.remove();
	});

	// --- constructor ---

	describe('constructor', () => {
		test('creates with default values', () => {
			assert.strictEqual(popover.visible, false);
			assert.strictEqual(popover.position, 'bottom');
			assert.strictEqual(popover.align, 'center');
			assert.strictEqual(popover.disabled, false);
		});

		test('takes options', () => {
			popover = new Popover({ position: 'top', align: 'start', disabled: true });
			assert.strictEqual(popover.position, 'top');
			assert.strictEqual(popover.align, 'start');
			assert.strictEqual(popover.disabled, true);
		});
	});

	// --- visibility ---

	describe('show/hide/toggle', () => {
		test('show sets visible, and a repeat no-ops', () => {
			popover.show();
			assert.strictEqual(popover.visible, true);
			popover.show();
			assert.strictEqual(popover.visible, true);
		});

		test('hide clears visible, and a repeat no-ops', () => {
			popover.show();
			popover.hide();
			assert.strictEqual(popover.visible, false);
			popover.hide();
			assert.strictEqual(popover.visible, false);
		});

		test('toggle flips visibility', () => {
			popover.toggle();
			assert.strictEqual(popover.visible, true);
			popover.toggle();
			assert.strictEqual(popover.visible, false);
		});

		test('toggle with explicit boolean forces state', () => {
			popover.toggle(true);
			assert.strictEqual(popover.visible, true);
			popover.toggle(true);
			assert.strictEqual(popover.visible, true);
			popover.toggle(false);
			assert.strictEqual(popover.visible, false);
			popover.toggle(false);
			assert.strictEqual(popover.visible, false);
		});

		test('does not throw without attached elements', () => {
			assert.doesNotThrow(() => {
				popover.show();
				popover.hide();
				popover.toggle();
			});
		});
	});

	// --- settings ---

	describe('settings', () => {
		test('disabled hides an open popover and blocks show until cleared', () => {
			popover.show();
			popover.disabled = true;
			assert.isFalse(popover.visible);
			popover.show();
			assert.isFalse(popover.visible, 'show no-ops while disabled');
			popover.disabled = false;
			popover.show();
			assert.isTrue(popover.visible);
		});

		test('visible and the settings rerun what reads them', () => {
			const seen: Array<string> = [];
			const stop = $effect.root(() => {
				$effect(() => {
					seen.push(`${popover.visible} ${popover.position} ${popover.align} ${popover.disabled}`);
				});
			});
			cleanups.push(stop);
			flushSync();
			const changes: Array<() => void> = [
				() => popover.show(),
				() => (popover.position = 'right'),
				() => (popover.align = 'end'),
				() => (popover.disabled = true)
			];
			for (const change of changes) {
				change();
				flushSync();
			}
			assert.deepStrictEqual(seen, [
				'false bottom center false',
				'true bottom center false',
				'true right center false',
				'true right end false',
				// disabling hides it
				'false right end true'
			]);
		});

		test('showing and hiding do not rerun the attachments', () => {
			let trigger_runs = 0;
			let content_runs = 0;
			const stop = $effect.root(() => {
				$effect(() => {
					trigger_runs++;
					return popover.trigger(els.trigger);
				});
				$effect(() => {
					content_runs++;
					return popover.content(els.content);
				});
			});
			cleanups.push(stop);
			flushSync();
			popover.show();
			flushSync();
			popover.position = 'top';
			popover.hide();
			flushSync();
			assert.strictEqual(trigger_runs, 1);
			assert.strictEqual(content_runs, 1);
		});
	});

	// --- trigger attachment ---

	describe('trigger attachment', () => {
		test('click toggles visibility', () => {
			attach(popover.trigger(els.trigger));

			els.trigger.click();
			assert.strictEqual(popover.visible, true);

			els.trigger.click();
			assert.strictEqual(popover.visible, false);
		});

		test('sets aria-expanded reflecting visibility', () => {
			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));

			assert.strictEqual(els.trigger.getAttribute('aria-expanded'), 'false');

			popover.show();
			assert.strictEqual(els.trigger.getAttribute('aria-expanded'), 'true');

			popover.hide();
			assert.strictEqual(els.trigger.getAttribute('aria-expanded'), 'false');
		});
	});

	// --- content attachment ---

	describe('content attachment', () => {
		test('sets position:fixed and z-index:10', () => {
			attach(popover.content(els.content));

			assert.strictEqual(els.content.style.position, 'fixed');
			assert.strictEqual(els.content.style.zIndex, '10');
		});

		test('places the content against the trigger', () => {
			popover = new Popover({ position: 'bottom', align: 'start' });
			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));

			assert_style(els.content, 'top', '320px');
			assert_style(els.content, 'left', '400px');
			assert_style(els.content, 'transform-origin', 'top');
		});

		test('sets role="dialog" by default', () => {
			attach(popover.content(els.content));
			assert.strictEqual(els.content.getAttribute('role'), 'dialog');
		});

		test('preserves existing role attribute', () => {
			els.content.setAttribute('role', 'menu');
			attach(popover.content(els.content));
			assert.strictEqual(els.content.getAttribute('role'), 'menu');
		});

		test('z-index applied for every position type', () => {
			const positions: Array<Position> = ['left', 'right', 'top', 'bottom', 'center', 'overlay'];
			for (const position of positions) {
				popover.position = position;
				attach(popover.content(els.content));
				assert.strictEqual(els.content.style.zIndex, '10', `z-index for '${position}'`);
				detach_last();
			}
		});
	});

	// --- positioning ---

	describe('positioning', () => {
		const CASES: Array<{ position: Position; top: string; left: string }> = [
			{ position: 'bottom', top: '320px', left: '370px' },
			{ position: 'top', top: '250px', left: '370px' },
			{ position: 'right', top: '285px', left: '440px' },
			{ position: 'left', top: '285px', left: '300px' },
			{ position: 'center', top: '285px', left: '370px' }
		];

		test.each(CASES)('$position sits against the trigger', ({ position, top, left }) => {
			popover.position = position;
			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));
			assert_style(els.content, 'top', top);
			assert_style(els.content, 'left', left);
		});

		test("overlay takes the trigger's box", () => {
			popover.position = 'overlay';
			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));
			assert_style(els.content, 'top', '300px');
			assert_style(els.content, 'left', '400px');
			assert_style(els.content, 'width', '40px');
			assert_style(els.content, 'height', '20px');
		});

		test('the content is hidden until a trigger attaches, then sits against it', async () => {
			attach(popover.content(els.content));
			assert_style(els.content, 'visibility', 'hidden');

			attach(popover.trigger(els.trigger));
			await next_frame();
			assert_style(els.content, 'visibility', '');
			assert_style(els.content, 'top', '320px');
		});

		test('a setting repositions attached content on the next frame', async () => {
			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));
			assert_style(els.content, 'top', '320px');

			popover.position = 'right';
			popover.align = 'start';
			await next_frame();
			assert_style(els.content, 'left', '440px');
			assert_style(els.content, 'top', '300px');
		});

		test("the content's margin is the gap from the trigger", () => {
			els.content.style.margin = '15px';
			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));
			// `top` places the margin box, so the content itself starts its margin below
			assert_style(els.content, 'top', '320px');
			assert_style(els.content, '--anchor_available_height', `${768 - 320 - 30}px`);
		});

		test('content cleanup stops the placement', async () => {
			attach(popover.trigger(els.trigger));
			const content_cleanup = popover.content(els.content);
			content_cleanup?.();

			stub_rect(els.trigger, { top: 100, left: 100, width: 40, height: 20 });
			await next_frame();
			assert_style(els.content, 'top', '320px');
		});
	});

	// --- outside click ---

	describe('outside click', () => {
		test('hides popover when clicking outside', () => {
			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));

			popover.show();
			dispatch_outside_click();

			assert.strictEqual(popover.visible, false);
		});

		test('clicking trigger or content does not dismiss', () => {
			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));
			popover.show();

			dispatch_outside_click(els.content);
			assert.strictEqual(popover.visible, true);

			dispatch_outside_click(els.trigger);
			assert.strictEqual(popover.visible, true);
		});

		test('clicking deeply nested content child does not dismiss', () => {
			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));

			const wrapper = document.createElement('div');
			const nested = document.createElement('em');
			wrapper.appendChild(nested);
			els.content.appendChild(wrapper);

			popover.show();
			dispatch_outside_click(nested);
			assert.strictEqual(popover.visible, true);
		});

		test('outside click does not dismiss when content element is missing', () => {
			// only the trigger attached: the listener is registered, but its guard
			// requires both elements
			attach(popover.trigger(els.trigger));
			popover.show();

			dispatch_outside_click();
			assert.strictEqual(popover.visible, true);
		});
	});

	// --- ARIA ---

	describe('ARIA', () => {
		test('establishes aria-controls relationship on show', () => {
			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));

			// aria-controls is established when show() calls #update_trigger_aria_attributes
			popover.show();
			assert.ok(els.content.id, 'content should have an id');
			assert.strictEqual(els.trigger.getAttribute('aria-controls'), els.content.id);
			assert.strictEqual(els.content.getAttribute('role'), 'dialog');
		});

		test('aria-expanded tracks visibility', () => {
			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));

			assert.strictEqual(els.trigger.getAttribute('aria-expanded'), 'false');

			popover.show();
			assert.strictEqual(els.trigger.getAttribute('aria-expanded'), 'true');

			popover.hide();
			assert.strictEqual(els.trigger.getAttribute('aria-expanded'), 'false');
		});

		test('aria-controls clears on hide', () => {
			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));

			popover.show();
			popover.hide();
			assert.isFalse(els.trigger.hasAttribute('aria-controls'));
		});

		test('aria-controls is set when content mounts after show', () => {
			// the usual `{#if popover.visible}` shape: content renders after `show()`
			attach(popover.trigger(els.trigger));
			popover.show();
			assert.isFalse(els.trigger.hasAttribute('aria-controls'));

			attach(popover.content(els.content));
			assert.ok(els.content.id, 'content should have an id');
			assert.strictEqual(els.trigger.getAttribute('aria-controls'), els.content.id);
		});

		test('aria-controls clears when the content unmounts', () => {
			attach(popover.trigger(els.trigger));
			popover.show();
			const content_cleanup = popover.content(els.content);
			assert.ok(els.trigger.hasAttribute('aria-controls'));

			content_cleanup?.();
			assert.isFalse(els.trigger.hasAttribute('aria-controls'));
		});

		test('content-before-trigger attachment order still establishes ARIA', () => {
			// attach content first, then trigger
			attach(popover.content(els.content));
			attach(popover.trigger(els.trigger));

			assert.strictEqual(els.trigger.getAttribute('aria-expanded'), 'false');
			assert.strictEqual(els.content.getAttribute('aria-labelledby'), els.trigger.id);
			popover.show();
			assert.ok(els.content.id, 'content should have an id');
			assert.strictEqual(els.trigger.getAttribute('aria-controls'), els.content.id);
		});

		test('the content is labelled by the trigger', () => {
			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));

			assert.ok(els.trigger.id, 'trigger should have an id');
			assert.strictEqual(els.content.getAttribute('aria-labelledby'), els.trigger.id);
		});

		test('content with its own name keeps it', () => {
			els.content.setAttribute('aria-label', 'own name');
			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));

			assert.isFalse(els.content.hasAttribute('aria-labelledby'));
		});
	});

	// --- Escape ---

	describe('Escape', () => {
		/** Dispatches a bubbling, cancelable `keydown` from `target` and returns it. */
		const press = (key: string, target: Element = document.body): KeyboardEvent => {
			const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
			target.dispatchEvent(event);
			return event;
		};

		test('hides a visible popover and prevents the default', () => {
			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));
			popover.show();

			const event = press('Escape');
			assert.isFalse(popover.visible);
			assert.isTrue(event.defaultPrevented, 'enclosing layers skip a handled Escape');
		});

		test('ignores other keys', () => {
			attach(popover.trigger(els.trigger));
			popover.show();

			press('Enter');
			assert.isTrue(popover.visible);
		});

		test('leaves an Escape another listener already handled', () => {
			attach(popover.trigger(els.trigger));
			popover.show();
			const handled = (e: KeyboardEvent): void => e.preventDefault();
			els.container.addEventListener('keydown', handled);
			cleanups.push(() => els.container.removeEventListener('keydown', handled));

			press('Escape', els.container);
			assert.isTrue(popover.visible);
		});

		test('listens only while visible', () => {
			attach(popover.trigger(els.trigger));
			popover.show();
			popover.hide();
			const event = press('Escape');
			assert.isFalse(event.defaultPrevented, 'no listener once hidden');

			const add_spy = vi.spyOn(document, 'addEventListener');
			popover.show();
			assert.isTrue(add_spy.mock.calls.some(([type]) => type === 'keydown'));
			add_spy.mockRestore();
		});

		test('returns focus to the trigger when focus was in the content', () => {
			const inner = document.createElement('button');
			els.content.append(inner);
			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));
			popover.show();
			inner.focus();

			press('Escape', inner);
			assert.strictEqual(document.activeElement, els.trigger);
		});

		test('leaves focus alone when it was outside the content', () => {
			const outside = document.createElement('button');
			document.body.append(outside);
			cleanups.push(() => outside.remove());
			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));
			popover.show();
			outside.focus();

			press('Escape', outside);
			assert.strictEqual(document.activeElement, outside);
		});

		test('the content unmounting removes the listener', () => {
			attach(popover.trigger(els.trigger));
			popover.show();
			const content_cleanup = popover.content(els.content);
			content_cleanup?.();

			const event = press('Escape');
			assert.isFalse(event.defaultPrevented);
		});
		test('a stale content teardown keeps the current listener', () => {
			const replacement = document.createElement('div');
			els.container.append(replacement);
			attach(popover.trigger(els.trigger));
			const stale_cleanup = popover.content(els.content);
			popover.show();
			attach(popover.content(replacement));

			stale_cleanup?.();
			const event = press('Escape');
			assert.isFalse(popover.visible);
			assert.isTrue(event.defaultPrevented);
		});

		describe('several visible', () => {
			let others: Array<{ popover: Popover; els: TestElements }>;

			beforeEach(() => {
				others = [];
			});

			afterEach(() => {
				for (const other of others) {
					other.popover.hide();
					other.els.container.remove();
				}
			});

			/** A second popover, its elements placed in `parent` when given. */
			const add_popover = (parent?: HTMLElement): { popover: Popover; els: TestElements } => {
				const other = { popover: new Popover(), els: create_test_elements() };
				if (parent) parent.append(other.els.container);
				attach(other.popover.trigger(other.els.trigger));
				attach(other.popover.content(other.els.content));
				others.push(other);
				return other;
			};

			test('only the newest closes, innermost first when nested', () => {
				attach(popover.trigger(els.trigger));
				attach(popover.content(els.content));
				popover.show();
				const inner = add_popover(els.content);
				inner.popover.show();
				const focused = document.createElement('button');
				inner.els.content.append(focused);
				focused.focus();

				press('Escape', focused);
				assert.isFalse(inner.popover.visible);
				assert.isTrue(popover.visible);
				assert.strictEqual(document.activeElement, inner.els.trigger);

				press('Escape', inner.els.trigger);
				assert.isFalse(popover.visible);
				assert.strictEqual(document.activeElement, els.trigger);
			});

			test('a popover whose content tore down leaves Escape to the older one', () => {
				attach(popover.trigger(els.trigger));
				attach(popover.content(els.content));
				popover.show();
				const other = { popover: new Popover(), els: create_test_elements() };
				others.push(other);
				attach(other.popover.trigger(other.els.trigger));
				const other_content_cleanup = other.popover.content(other.els.content);
				other.popover.show();

				other_content_cleanup?.();
				press('Escape');
				assert.isFalse(popover.visible);
			});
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

			test('a popover outside the modal leaves Escape to it', () => {
				attach(popover.trigger(els.trigger));
				attach(popover.content(els.content));
				popover.show();

				const event = press('Escape', dialog);
				assert.isTrue(popover.visible);
				assert.isFalse(event.defaultPrevented, "the modal's close request stays intact");
			});

			test('a popover inside the modal still closes first', () => {
				dialog.append(els.container);
				attach(popover.trigger(els.trigger));
				attach(popover.content(els.content));
				popover.show();

				const event = press('Escape', els.content);
				assert.isFalse(popover.visible);
				assert.isTrue(event.defaultPrevented);
			});
		});
	});

	// --- class management ---

	describe('cleanup', () => {
		test('trigger cleanup removes click handler', () => {
			const trigger_cleanup = popover.trigger(els.trigger);

			els.trigger.click();
			assert.strictEqual(popover.visible, true);

			trigger_cleanup?.();

			// click no longer toggles
			els.trigger.click();
			assert.strictEqual(popover.visible, true);
		});

		test('content cleanup hides the popover, with nothing left to show', () => {
			attach(popover.trigger(els.trigger));
			const content_cleanup = popover.content(els.content);

			popover.show();
			content_cleanup?.();
			assert.strictEqual(popover.visible, false);
			assert.strictEqual(els.trigger.getAttribute('aria-expanded'), 'false');
		});

		test('a stale content cleanup leaves the newer content shown', () => {
			const replacement = document.createElement('div');
			document.body.append(replacement);
			cleanups.push(() => replacement.remove());
			attach(popover.trigger(els.trigger));
			const stale_cleanup = popover.content(els.content);
			attach(popover.content(replacement));
			popover.show();

			stale_cleanup?.();
			assert.strictEqual(popover.visible, true);
			dispatch_outside_click();
			assert.strictEqual(popover.visible, false, 'still listening');
		});
	});

	// --- edge cases ---

	describe('edge cases', () => {
		test('rapid toggle cycles end where they should', () => {
			attach(popover.trigger(els.trigger));

			for (let i = 0; i < 10; i++) {
				els.trigger.click();
			}
			// an even count from hidden is back to hidden
			assert.strictEqual(popover.visible, false);

			els.trigger.click();
			assert.strictEqual(popover.visible, true);
		});

		test('DOM sibling manipulation does not break state', () => {
			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));
			popover.show();

			const sibling = document.createElement('div');
			els.container.appendChild(sibling);
			els.container.removeChild(sibling);

			assert.strictEqual(popover.visible, true);
			els.trigger.click();
			assert.strictEqual(popover.visible, false);
		});

		test('element removal does not throw', () => {
			attach(popover.trigger(els.trigger));
			popover.show();
			els.trigger.remove();
			assert.doesNotThrow(() => popover.hide());
		});

		test('state preserved across attachment recreation', () => {
			popover = new Popover({ position: 'top', align: 'start' });
			let cleanup = popover.trigger(els.trigger);

			els.trigger.click();
			assert.strictEqual(popover.visible, true);

			// recreate attachment (simulates reactive re-mount)
			cleanup?.();
			cleanup = popover.trigger(els.trigger);
			attach(cleanup);

			assert.strictEqual(popover.visible, true);
			assert.strictEqual(popover.position, 'top');
			assert.strictEqual(popover.align, 'start');
		});

		test('multiple independent popovers', () => {
			const els2 = create_test_elements();
			const popover2 = new Popover();

			attach(popover.trigger(els.trigger));
			attach(popover.content(els.content));
			attach(popover2.trigger(els2.trigger));
			attach(popover2.content(els2.content));

			popover.show();
			assert.strictEqual(popover.visible, true);
			assert.strictEqual(popover2.visible, false);

			popover2.show();
			assert.strictEqual(popover.visible, true);
			assert.strictEqual(popover2.visible, true);

			popover.hide();
			assert.strictEqual(popover.visible, false);
			assert.strictEqual(popover2.visible, true);

			popover2.hide();
			els2.container.remove();
		});
	});
});
