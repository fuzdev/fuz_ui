/**
 * Shared focus tests for contextmenu components: where the focus goes as the menu opens, moves its
 * selection, runs an entry, and closes, and what the items and submenus are named.
 */

import { describe, test, assert, afterEach, vi } from 'vitest';
import { flushSync } from 'svelte';

import type { ContextmenuRun } from '#lib/contextmenu_state.svelte.ts';
import ContextmenuFocusHarness from './ContextmenuFocusHarness.svelte';
import { create_test_contextmenu } from './contextmenu_test_helpers.ts';
import {
	create_contextmenu_event,
	create_keyboard_event,
	create_mouse_event,
	create_touch_event,
	set_event_time,
	mount_component,
	read_state_on,
	unmount_component
} from './test_helpers.ts';

export const create_shared_focus_tests = (Component: any, component_name: string): void => {
	describe(`${component_name} - Focus`, () => {
		let mounted: { instance: any; container: HTMLElement } | null = null;

		const unmount = async (): Promise<void> => {
			if (!mounted) return;
			const { instance, container } = mounted;
			mounted = null;
			await unmount_component(instance, container);
		};

		afterEach(unmount);

		const setup = (run: ContextmenuRun = () => {}, scoped = false, disabled = false) => {
			const contextmenu = create_test_contextmenu();
			mounted = mount_component(ContextmenuFocusHarness as any, {
				Root: Component,
				contextmenu,
				scoped,
				disabled,
				run
			});
			flushSync();
			const { container, instance } = mounted;
			const find = (selector: string): HTMLElement => {
				const el = container.querySelector<HTMLElement>(selector);
				assert(el, selector);
				return el;
			};
			const opener = find('.opener');
			opener.focus();
			return {
				contextmenu,
				instance,
				opener,
				elsewhere: find('.elsewhere'),
				find,
				/** Opens the menu of `opener` while the input has the focus, as a button that takes none. */
				open_from_input: (): void => {
					find('.editable').focus();
					open_on(opener);
				},
				/** The item whose text is `text`. */
				find_item: (text: string): HTMLElement => {
					const items = [...container.querySelectorAll<HTMLElement>('.menuitem')];
					const item = items.find(
						(el) => el.querySelector('.menuitem_title')?.textContent.trim() === text
					);
					assert(item, text);
					return item;
				}
			};
		};

		const press_pointer = (target: Element, pointerType = 'mouse'): void => {
			target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType }));
		};

		const press_key = (key: string, options?: KeyboardEventInit): KeyboardEvent => {
			const event = create_keyboard_event(key, options);
			(document.activeElement ?? document.body).dispatchEvent(event);
			flushSync();
			return event;
		};

		/** Fires the `contextmenu` event that a press or a key makes. */
		const open_on = (target: Element): void => {
			target.dispatchEvent(create_contextmenu_event(100, 100));
			flushSync();
		};

		const assert_focus = (expected: Element, message?: string): void => {
			assert.strictEqual(document.activeElement, expected, message);
		};

		test('the open menu has the focus, and closing it returns the focus', () => {
			const { contextmenu, opener, find } = setup();
			press_pointer(opener);
			open_on(opener);
			assert_focus(find('.contextmenu'));
			assert.isEmpty(contextmenu.selections);
			press_key('Escape');
			assert.isFalse(contextmenu.opened);
			assert_focus(opener);
		});

		test('a menu opened by a key has its first item selected and focused', () => {
			const { contextmenu, opener, find_item } = setup();
			press_pointer(opener);
			press_key('ContextMenu');
			open_on(opener);
			assert.strictEqual(contextmenu.selections.at(-1), contextmenu.root_menu.items[0]);
			assert_focus(find_item('first'));
			contextmenu.close();
			flushSync();

			press_pointer(opener);
			press_key('Control', { repeat: true });
			open_on(opener);
			assert.isEmpty(contextmenu.selections, 'a key held through the press did not open it');
		});

		test('the focus follows the selection, in and out of a submenu', () => {
			const { opener, find_item } = setup();
			open_on(opener);
			press_key('ArrowDown');
			assert_focus(find_item('first'));
			press_key('ArrowDown');
			assert_focus(find_item('link'));
			press_key('End');
			assert_focus(find_item('outer'));
			press_key('ArrowRight');
			assert_focus(find_item('outer entry'));
			press_key('ArrowLeft');
			assert_focus(find_item('outer'));
			find_item('link').dispatchEvent(create_mouse_event('mouseenter'));
			flushSync();
			assert_focus(find_item('link'), 'hovering selects too');
		});

		test('disabled, a text entry and a submenu take the focus and nothing else', () => {
			const run = vi.fn();
			const { contextmenu, opener, find_item } = setup(run, false, true);
			open_on(opener);
			const [text, outer] = [find_item('text'), find_item('outer')];
			for (const item of [text, outer]) {
				assert.strictEqual(item.getAttribute('aria-disabled'), 'true');
				item.dispatchEvent(create_mouse_event('mouseenter'));
				item.click();
			}
			flushSync();
			assert.isEmpty(contextmenu.selections, 'the pointer selects neither');

			press_key('ArrowDown');
			press_key('ArrowDown');
			press_key('ArrowDown');
			assert_focus(text);
			press_key('Enter');
			assert.strictEqual(run.mock.calls.length, 0);

			press_key('ArrowDown');
			assert_focus(outer);
			press_key('ArrowRight');
			press_key('Enter');
			assert_focus(outer);
			assert.strictEqual(outer.getAttribute('aria-expanded'), 'false');
			assert.isTrue(contextmenu.opened);
		});

		test('focus that moved out of the menu is left there', () => {
			const { contextmenu, opener, elsewhere } = setup();
			open_on(opener);
			elsewhere.focus();
			contextmenu.select_next();
			flushSync();
			assert_focus(elsewhere, 'through a selection');
			contextmenu.close();
			flushSync();
			assert_focus(elsewhere, 'through a close');
		});

		test('Tab closes the menu and moves on from the opener', () => {
			const { contextmenu, opener } = setup();
			open_on(opener);
			press_key('ArrowDown');
			// read as the event leaves the window, before the browser would act on it
			let focused: Element | null = null;
			const on_keydown = (): void => {
				focused = document.activeElement;
			};
			window.addEventListener('keydown', on_keydown, { once: true });
			const event = press_key('Tab');
			assert.isFalse(event.defaultPrevented);
			assert.isFalse(contextmenu.opened);
			assert.strictEqual(focused, opener);
		});

		test('reopening an open menu keeps the first opener', () => {
			const { contextmenu, opener, elsewhere, find } = setup();
			open_on(opener);
			const menu = find('.contextmenu');
			// a press that moves no focus
			open_on(opener);
			assert.notStrictEqual(find('.contextmenu'), menu);
			assert_focus(find('.contextmenu'));
			contextmenu.close();
			assert_focus(opener);
			flushSync();
			assert_focus(opener);

			// a press that moves it
			open_on(opener);
			elsewhere.focus();
			open_on(opener);
			contextmenu.close();
			assert_focus(elsewhere);
		});

		test('text selected on the page stays selected in a browser whose focus clears it', () => {
			const { contextmenu, opener } = setup();
			const selection = window.getSelection()!;
			const { focus } = HTMLElement.prototype;
			const focused = vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(function (
				this: HTMLElement,
				options
			) {
				focus.call(this, options);
				selection.removeAllRanges();
			});
			try {
				const text = opener.firstChild!;
				selection.setBaseAndExtent(text, 4, text, 1);
				open_on(opener);
				press_key('ArrowDown');
				contextmenu.close();
				flushSync();
				assert.strictEqual(focused.mock.calls.length, 3, 'the menu, the item, the opener');
				assert.strictEqual(selection.toString(), 'pen');
				assert.strictEqual(selection.anchorOffset, 4, 'in the same direction');
			} finally {
				focused.mockRestore();
				selection.removeAllRanges();
			}
		});

		test('unmounting the root returns the focus to an opener outside it', async () => {
			const { contextmenu } = setup();
			const outside = document.createElement('button');
			document.body.append(outside);
			outside.focus();
			contextmenu.open([(() => {}) as any], 100, 100);
			flushSync();
			assert.notStrictEqual(document.activeElement, outside);
			await unmount();
			assert_focus(outside);
			outside.remove();
		});

		test('a page listener that reads state does not move the focus when it changes', () => {
			const state = read_state_on('focusin');
			try {
				const { opener, find, find_item } = setup();
				open_on(opener);
				const menu = find('.contextmenu');
				press_key('ArrowDown');
				press_key('ArrowDown');
				state.change();
				assert.strictEqual(find('.contextmenu'), menu);
				assert_focus(find_item('link'));
			} finally {
				state.stop();
			}
		});

		test('a page listener that reads state as the menu shows does not show it again', () => {
			const state = read_state_on('beforetoggle');
			// jsdom has no Popover API
			const show_popover = vi.fn(function (this: HTMLElement) {
				this.dispatchEvent(new Event('beforetoggle'));
			});
			HTMLElement.prototype.showPopover = show_popover;
			try {
				open_on(setup().opener);
				assert.strictEqual(show_popover.mock.calls.length, 1);
				state.change();
				assert.strictEqual(show_popover.mock.calls.length, 1);
			} finally {
				state.stop();
				delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover;
			}
		});

		test('the focus returns to an opener in a shadow root', () => {
			const { contextmenu, find } = setup();
			const root = find('.elsewhere').parentElement!;
			const host = document.createElement('div');
			const input = document.createElement('input');
			host.attachShadow({ mode: 'open' }).append(input);
			root.append(host);
			input.focus();
			contextmenu.open([(() => {}) as any], 100, 100);
			flushSync();
			assert_focus(find('.contextmenu'));
			contextmenu.close();
			assert_focus(host);
			assert.strictEqual(host.shadowRoot!.activeElement, input);
			host.remove();
		});

		test('with the menus of two scoped roots open, the keys go to the one with the focus', async () => {
			const first = setup(undefined, true);
			const first_mounted = mounted!;
			const second = setup(undefined, true);
			try {
				open_on(first.opener);
				open_on(second.opener);
				assert.isTrue(first.contextmenu.opened);
				press_key('ArrowDown');
				assert.isEmpty(first.contextmenu.selections);
				assert_focus(second.find_item('first'));
				press_key('Escape');
				assert.isTrue(first.contextmenu.opened);
				assert.isFalse(second.contextmenu.opened);
			} finally {
				await unmount_component(first_mounted.instance, first_mounted.container);
			}
		});

		describe('running an entry', () => {
			test('the run sees the focus as it was before the menu', () => {
				let focused: Element | null = null;
				const { contextmenu, opener } = setup(() => {
					focused = document.activeElement;
				});
				open_on(opener);
				press_key('ArrowDown');
				press_key('Enter');
				assert.strictEqual(focused, opener);
				assert.isFalse(contextmenu.opened);
				assert_focus(opener);
			});

			test('what the run focuses keeps the focus', () => {
				const { opener, find } = setup(() => mounted!.instance.edit());
				open_on(opener);
				press_key('ArrowDown');
				press_key('Enter');
				assert_focus(find('input'));
			});

			test.each<[label: string, run: ContextmenuRun]>([
				['returns `close: false`', () => ({ ok: true, close: false })],
				['fails', () => ({ ok: false, message: 'no' })],
				[
					'throws',
					() => {
						throw Error('no');
					}
				],
				['resolves to `close: false`', async () => ({ ok: true, close: false })],
				['rejects', async () => Promise.reject(Error('no'))]
			])('a run that %s leaves the focus on its entry', async (_label, run) => {
				const { contextmenu, opener, find_item } = setup(run);
				open_on(opener);
				press_key('ArrowDown');
				press_key('Enter');
				await vi.waitFor(() => assert.isFalse((contextmenu.root_menu.items[0] as any).pending));
				assert.isTrue(contextmenu.opened);
				assert_focus(find_item('first'));
			});

			test('the selection can move while a run is pending, and has the focus once it settles', async () => {
				let resolve!: (result: { ok: true; close: false }) => void;
				const { contextmenu, opener, find_item } = setup(
					() => new Promise((r) => (resolve = r as typeof resolve))
				);
				open_on(opener);
				press_key('ArrowDown');
				press_key('Enter');
				press_key('ArrowDown');
				assert_focus(opener);
				resolve({ ok: true, close: false });
				await vi.waitFor(() => assert_focus(find_item('link')));
				assert.isTrue(contextmenu.opened);
			});

			test.each<[label: string, kept: boolean, run: ContextmenuRun]>([
				['fails late', true, async () => Promise.reject(Error('no'))],
				['resolves to `close: false`', true, async () => ({ ok: true, close: false })],
				[
					'throws at once',
					false,
					() => {
						throw Error('no');
					}
				]
			])(
				'a run that %s leaves an input it was opened from focused: %s',
				async (_label, kept, run) => {
					const { contextmenu, find, find_item, open_from_input } = setup(run);
					open_from_input();
					const [entry] = contextmenu.root_menu.items;
					void contextmenu.activate(entry!);
					await vi.waitFor(() => assert.isFalse((entry as any).pending));
					flushSync();
					assert.isTrue(contextmenu.opened);
					contextmenu.select(entry!);
					assert_focus(kept ? find('.editable') : find_item('first'));
				}
			);

			test('a run that moves the focus and leaves the menu open keeps it moved', () => {
				const { contextmenu, opener, elsewhere } = setup(() => {
					elsewhere.focus();
					return { ok: true, close: false };
				});
				open_on(opener);
				press_key('ArrowDown');
				press_key('Enter');
				assert.isTrue(contextmenu.opened);
				assert_focus(elsewhere);
			});
		});

		describe('submenus', () => {
			/** The names of the submenus that show. */
			const shown = (): Array<string> =>
				[...mounted!.container.querySelectorAll<HTMLElement>('menu')]
					.filter((el) => !el.closest('[style*="visibility: hidden"]'))
					.map((el) => to_name(el));

			const to_name = (el: HTMLElement): string => {
				const labels = document.querySelectorAll(`[id="${el.getAttribute('aria-labelledby')}"]`);
				assert.lengthOf(labels, 1);
				return labels[0]!.querySelector('.menuitem_title')!.textContent.trim();
			};

			test('Escape closes one at a time, to its parent item, and then the menu', () => {
				const { contextmenu, opener, find_item } = setup();
				open_on(opener);
				for (const key of ['End', 'ArrowRight', 'ArrowDown', 'ArrowRight']) press_key(key);
				assert_focus(find_item('inner entry'));
				assert.deepEqual(shown(), ['outer', 'inner']);

				press_key('Escape');
				assert_focus(find_item('inner'));
				assert.strictEqual(find_item('inner').getAttribute('aria-expanded'), 'false');
				assert.deepEqual(shown(), ['outer']);

				press_key('Escape');
				assert_focus(find_item('outer'));
				assert.strictEqual(find_item('outer').getAttribute('aria-expanded'), 'false');
				assert.isEmpty(shown());

				assert.isTrue(contextmenu.opened);
				press_key('Escape');
				assert.isFalse(contextmenu.opened);
				assert_focus(opener);
			});

			test.each([
				['ArrowRight', () => press_key('ArrowRight'), 'outer entry'],
				['Enter', () => press_key('Enter'), 'outer entry'],
				['a click', (item: HTMLElement) => item.click(), 'outer']
			])('%s expands a closed one', (_label, expand, focused) => {
				const { opener, find_item } = setup();
				open_on(opener);
				for (const key of ['End', 'ArrowRight', 'ArrowLeft']) press_key(key);
				assert.isEmpty(shown());
				expand(find_item('outer'));
				flushSync();
				assert.deepEqual(shown(), ['outer']);
				assert.strictEqual(find_item('outer').getAttribute('aria-expanded'), 'true');
				assert_focus(find_item(focused));
			});

			test('one that the selection left is not expanded', () => {
				const { opener, find_item } = setup();
				open_on(opener);
				press_key('End');
				assert.strictEqual(find_item('outer').getAttribute('aria-expanded'), 'true');
				press_key('Home');
				assert.strictEqual(find_item('outer').getAttribute('aria-expanded'), 'false');
				assert.isEmpty(shown());
			});

			test('a click with no pointer over it opens one', () => {
				const { opener, find_item } = setup();
				open_on(opener);
				find_item('outer').click();
				flushSync();
				assert.deepEqual(shown(), ['outer']);
				assert_focus(find_item('outer'));
			});

			test('each is a menu named by its parent item, and icons are in no name', () => {
				const { opener, find } = setup();
				open_on(opener);
				for (const key of ['End', 'ArrowRight']) press_key(key);
				assert.strictEqual(find('menu').getAttribute('role'), 'menu');
				assert.strictEqual(to_name(find('menu')), 'outer');
				const icons = [...find('.contextmenu').querySelectorAll('.menuitem_icon')];
				assert.deepEqual(icons.map((icon) => icon.textContent.trim()).filter(Boolean), [
					'F',
					'L',
					'O'
				]);
				for (const icon of icons) assert.strictEqual(icon.getAttribute('aria-hidden'), 'true');
			});
		});

		describe.each([false, true])('touch, scoped: %s', (scoped) => {
			let time = 1000;

			/** Fires what a touch does up to its release, at a time after the last one's. */
			const touch = (target: Element, held?: () => void): TouchEvent => {
				const point = { clientX: (time += 1000), clientY: 100, target };
				press_pointer(target, 'touch');
				target.dispatchEvent(create_touch_event('touchstart', [point]));
				held?.();
				const touchend = create_touch_event('touchend', []);
				set_event_time(touchend, (time += 50));
				target.dispatchEvent(touchend);
				return touchend;
			};

			/** Fires the mouse events that a browser makes from a tap, at the time of its release. */
			const synthesize_mouse = (target: Element): void => {
				for (const type of ['mousedown', 'mouseup', 'click']) {
					const event = create_mouse_event(type);
					set_event_time(event, time);
					target.dispatchEvent(event);
				}
				flushSync();
			};

			const tap = (target: Element): void => {
				if (!touch(target).defaultPrevented) synthesize_mouse(target);
			};

			const open_by_touch = (opener: Element): TouchEvent => touch(opener, () => open_on(opener));

			test('the release of the touch that opened the menu does nothing to it', async () => {
				const run = vi.fn();
				const { contextmenu, opener, elsewhere, find_item } = setup(run, scoped);
				assert.isTrue(open_by_touch(opener).defaultPrevented);
				// a browser can synthesize them regardless
				synthesize_mouse(find_item('first'));
				synthesize_mouse(elsewhere);
				// a click runs its entry in a later task
				await new Promise((resolve) => setTimeout(resolve, 10));
				assert.isTrue(contextmenu.opened);
				assert.strictEqual(run.mock.calls.length, 0);
			});

			test('a tap runs an entry', async () => {
				const run = vi.fn();
				const { contextmenu, opener, find_item } = setup(run, scoped);
				open_by_touch(opener);
				tap(find_item('first'));
				await vi.waitFor(() => assert.strictEqual(run.mock.calls.length, 1));
				assert.isFalse(contextmenu.opened);
			});

			test('a tap outside closes the menu', () => {
				const { contextmenu, opener, elsewhere } = setup(undefined, scoped);
				open_by_touch(opener);
				tap(elsewhere);
				assert.isFalse(contextmenu.opened);

				open_by_touch(opener);
				tap(document.body);
				assert.isFalse(contextmenu.opened);
			});

			test('a mouse click runs an entry', async () => {
				const run = vi.fn();
				const { opener, find_item } = setup(run, scoped);
				open_by_touch(opener);
				press_pointer(find_item('first'));
				find_item('first').click();
				await vi.waitFor(() => assert.strictEqual(run.mock.calls.length, 1));
			});
		});
	});
};
