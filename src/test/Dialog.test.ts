/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, vi, beforeEach, afterEach } from 'vitest';
import { createRawSnippet, flushSync, mount, unmount } from 'svelte';

import './dialog_test_helpers.ts'; // polyfills `<dialog>` modal methods for jsdom
import type { DialogContext } from '#lib/dialog.ts';
import Dialog from '#lib/Dialog.svelte';
import DialogShowHarness from './DialogShowHarness.svelte';
import {
	mount_component,
	unmount_component,
	create_keyboard_event,
	create_mouse_event,
	read_state_on
} from './test_helpers.ts';

let mounted: { instance: any; container: HTMLElement } | null = null;

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
	vi.restoreAllMocks();
});

// an empty no-op children snippet, matching the contextmenu test pattern
const empty_children = (() => {}) as any;

const mount_dialog = (props: Record<string, any> = {}): HTMLDialogElement => {
	mounted = mount_component(Dialog as any, { children: empty_children, ...props });
	flushSync();
	const dialog = mounted.container.querySelector('dialog');
	assert(dialog instanceof HTMLDialogElement);
	return dialog;
};

/** Presses Escape in the dialog, returning whether its default was prevented. */
const press_escape = (dialog: HTMLDialogElement): boolean => {
	const event = create_keyboard_event('Escape');
	dialog.dispatchEvent(event);
	flushSync();
	return event.defaultPrevented;
};

describe('Dialog', () => {
	test('mounting opens the dialog via showModal', () => {
		const dialog = mount_dialog();
		assert(dialog.open);
	});

	test('state that a page listener reads as it opens does not reopen it', () => {
		const state = read_state_on('focusin');
		const show_modal = vi
			.spyOn(HTMLDialogElement.prototype, 'showModal')
			.mockImplementation(function (this: HTMLDialogElement) {
				this.open = true;
				// a browser focuses something in it
				this.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
			});
		try {
			mount_dialog();
			state.change();
			assert.equal(show_modal.mock.calls.length, 1);
		} finally {
			state.stop();
		}
	});

	test('cancel (Escape) closes and calls onclose once', () => {
		const onclose = vi.fn();
		const dialog = mount_dialog({ onclose });
		dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
		// a second dismissal is a no-op thanks to the `closing` guard
		dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
		flushSync();
		assert.equal(onclose.mock.calls.length, 1);
		assert(!dialog.open);
	});

	test('onbeforeclose returning false vetoes the close', () => {
		const onclose = vi.fn();
		const dialog = mount_dialog({ onclose, onbeforeclose: () => false });
		dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
		flushSync();
		assert.equal(onclose.mock.calls.length, 0);
		assert(dialog.open);
	});

	test('a press outside the content closes when dismissable', () => {
		const onclose = vi.fn();
		mount_dialog({ onclose });
		const wrapper = mounted!.container.querySelector('.dialog-wrapper');
		assert(wrapper instanceof HTMLElement);
		wrapper.dispatchEvent(create_mouse_event('mousedown'));
		flushSync();
		assert.equal(onclose.mock.calls.length, 1);
	});

	test('a press outside does nothing when not dismissable', () => {
		const onclose = vi.fn();
		mount_dialog({ onclose, dismissable: false });
		const wrapper = mounted!.container.querySelector('.dialog-wrapper');
		assert(wrapper instanceof HTMLElement);
		wrapper.dispatchEvent(create_mouse_event('mousedown'));
		flushSync();
		assert.equal(onclose.mock.calls.length, 0);
	});

	test('onbeforeclose vetoes a click-outside close', () => {
		const onclose = vi.fn();
		mount_dialog({ onclose, onbeforeclose: () => false });
		const wrapper = mounted!.container.querySelector('.dialog-wrapper');
		assert(wrapper instanceof HTMLElement);
		wrapper.dispatchEvent(create_mouse_event('mousedown'));
		flushSync();
		assert.equal(onclose.mock.calls.length, 0);
	});

	test('a press outside closes a dialog rendered inside a match of `content_selector`', () => {
		const onclose = vi.fn();
		mount_dialog({ onclose });
		mounted!.container.className = 'pane';
		const wrapper = mounted!.container.querySelector('.dialog-wrapper');
		assert(wrapper instanceof HTMLElement);
		wrapper.dispatchEvent(create_mouse_event('mousedown'));
		flushSync();
		assert.equal(onclose.mock.calls.length, 1);
	});

	test('a press inside a match of `content_selector` in `children` does not close', () => {
		const onclose = vi.fn();
		const children = createRawSnippet(() => ({
			render: () => '<div class="pane"><p>content</p></div>'
		}));
		const dialog = mount_dialog({ onclose, children });
		dialog.querySelector('p')!.dispatchEvent(create_mouse_event('mousedown'));
		flushSync();
		assert.equal(onclose.mock.calls.length, 0);
	});

	test('a close by the browser calls onclose once, without onbeforeclose', () => {
		const onclose = vi.fn();
		const onbeforeclose = vi.fn(() => false);
		const dialog = mount_dialog({ onclose, onbeforeclose });
		// what the submit of a `<form method="dialog">` does
		dialog.close();
		assert.equal(onclose.mock.calls.length, 1);
		assert.equal(onbeforeclose.mock.calls.length, 0);
	});

	test('unmounting closes without calling onclose', async () => {
		const onclose = vi.fn();
		const dialog = mount_dialog({ onclose });
		await unmount_component(mounted!.instance, mounted!.container);
		mounted = null;
		assert(!dialog.open);
		assert.equal(onclose.mock.calls.length, 0);
	});

	describe('a close by `show` or an unmount', () => {
		let opener: HTMLButtonElement;
		let elsewhere: HTMLButtonElement;

		beforeEach(() => {
			opener = document.createElement('button');
			elsewhere = document.createElement('button');
			document.body.append(opener, elsewhere);
			opener.focus();
		});

		afterEach(() => {
			opener.remove();
			elsewhere.remove();
		});

		const mount_show = (): { show: (show: boolean) => void; inner: HTMLButtonElement } => {
			mounted = mount_component(DialogShowHarness as any, {});
			flushSync();
			const { instance, container } = mounted;
			const inner = container.querySelector<HTMLButtonElement>('dialog button');
			assert(inner);
			return {
				show: (show) => {
					instance.set_show(show);
					flushSync();
				},
				inner
			};
		};

		test('returns the focus from inside to the element that had it', async () => {
			const { show, inner } = mount_show();
			inner.focus();
			show(false);
			assert.strictEqual(document.activeElement, opener);

			elsewhere.focus();
			show(true);
			mounted!.container.querySelector('button')!.focus();
			await unmount_component(mounted!.instance, mounted!.container);
			mounted = null;
			assert.strictEqual(document.activeElement, elsewhere, 'the one that had it at this opening');
		});

		test('returns the focus into an open shadow root', () => {
			const root = document.createElement('div').attachShadow({ mode: 'open' });
			const button = document.createElement('button');
			root.append(button);
			document.body.append(root.host);
			button.focus();
			assert.strictEqual(root.activeElement, button);
			mount_show().show(false);
			assert.strictEqual(root.activeElement, button);
			root.host.remove();
		});

		test('returns focus that fell to the page', () => {
			const { show, inner } = mount_show();
			inner.focus();
			inner.remove();
			assert.strictEqual(document.activeElement, document.body);
			show(false);
			assert.strictEqual(document.activeElement, opener);
		});

		test('leaves focus that moved elsewhere', () => {
			const { show } = mount_show();
			elsewhere.focus();
			show(false);
			assert.strictEqual(document.activeElement, elsewhere);
		});
	});

	test('a cancel that bubbles from the content, like a file picker’s, does not close', () => {
		const onclose = vi.fn();
		const children = createRawSnippet(() => ({ render: () => '<input type="file" />' }));
		const dialog = mount_dialog({ onclose, children });
		dialog.querySelector('input')!.dispatchEvent(new Event('cancel', { bubbles: true }));
		flushSync();
		assert.equal(onclose.mock.calls.length, 0);
		assert(dialog.open);
	});

	// past a browser's limit of refusals, the `cancel` that follows the key can't be canceled
	test('onbeforeclose vetoes Escape on the key itself, every time', () => {
		const onclose = vi.fn();
		const onbeforeclose = vi.fn(() => false);
		const dialog = mount_dialog({ onclose, onbeforeclose });
		assert(press_escape(dialog));
		assert(press_escape(dialog));
		assert.equal(onbeforeclose.mock.calls.length, 2);
		assert.equal(onclose.mock.calls.length, 0);
		assert(dialog.open);
	});

	test('Escape allowed by onbeforeclose closes, asking once', () => {
		const onclose = vi.fn();
		const onbeforeclose = vi.fn();
		const dialog = mount_dialog({ onclose, onbeforeclose });
		assert(press_escape(dialog));
		assert.equal(onbeforeclose.mock.calls.length, 1);
		assert.equal(onclose.mock.calls.length, 1);
		assert(!dialog.open);
	});

	test('Escape without onbeforeclose is left to the browser', () => {
		const onclose = vi.fn();
		const dialog = mount_dialog({ onclose });
		assert(!press_escape(dialog));
		assert.equal(onclose.mock.calls.length, 0);
	});

	test('an Escape that the content prevented is left alone', () => {
		const onbeforeclose = vi.fn(() => false);
		const dialog = mount_dialog({ onbeforeclose });
		dialog.firstElementChild!.addEventListener('keydown', (e) => e.preventDefault());
		dialog.firstElementChild!.dispatchEvent(create_keyboard_event('Escape'));
		assert.equal(onbeforeclose.mock.calls.length, 0);
	});

	test('Escape is left to a layer opened over the dialog', () => {
		const onbeforeclose = vi.fn(() => false);
		const dialog = mount_dialog({ onbeforeclose });
		// jsdom never matches `:modal`, so this names the open layers
		const over = document.createElement('dialog');
		const query = vi.spyOn(document, 'querySelectorAll').mockReturnValue([dialog, over] as any);
		assert(!press_escape(dialog));
		assert.equal(onbeforeclose.mock.calls.length, 0);
		query.mockReturnValue([dialog] as any);
		assert(press_escape(dialog));
		assert.equal(onbeforeclose.mock.calls.length, 1);
	});

	test('Escape is not left to a layer the dialog opened over', () => {
		// jsdom never matches `:modal`, so this names the open layers
		const below = document.createElement('dialog');
		const query = vi.spyOn(document, 'querySelectorAll').mockReturnValue([below] as any);
		const onbeforeclose = vi.fn(() => false);
		const dialog = mount_dialog({ onbeforeclose });
		query.mockReturnValue([below, dialog] as any);
		assert(press_escape(dialog));
		assert.equal(onbeforeclose.mock.calls.length, 1);
	});

	test.each(['any', 'closerequest'])(
		'Escape is left to a non-modal dialog with closedby="%s" opened over the dialog',
		(closedby) => {
			const onbeforeclose = vi.fn(() => false);
			const children = createRawSnippet(() => ({
				render: () => `<dialog closedby="${closedby}"></dialog>`
			}));
			const dialog = mount_dialog({ onbeforeclose, children });
			const inner = dialog.querySelector('dialog')!;
			assert(press_escape(dialog), 'closed, it takes nothing');
			inner.show();
			assert(!press_escape(dialog));
			assert.equal(onbeforeclose.mock.calls.length, 1);
		}
	);

	test('Escape is left to a layer in a shadow root that has the focus', () => {
		const onbeforeclose = vi.fn(() => false);
		const dialog = mount_dialog({ onbeforeclose });
		const host = dialog.appendChild(document.createElement('div'));
		const inner = document.createElement('dialog');
		inner.setAttribute('closedby', 'any');
		host.attachShadow({ mode: 'open' }).append(inner);
		inner.show();
		const event = create_keyboard_event('Escape', { composed: true });
		inner.dispatchEvent(event);
		assert(!event.defaultPrevented);
		assert.equal(onbeforeclose.mock.calls.length, 0);
	});

	test.each([
		['isComposing', { isComposing: true }],
		['keyCode 229, as in Safari', { keyCode: 229 }]
	])('an Escape that cancels an IME composition does not close: %s', (_, init) => {
		const onbeforeclose = vi.fn();
		const dialog = mount_dialog({ onbeforeclose });
		const event = create_keyboard_event('Escape', init);
		dialog.dispatchEvent(event);
		assert(!event.defaultPrevented);
		assert.equal(onbeforeclose.mock.calls.length, 0);
	});

	test('closedby="none" keeps Escape from closing', () => {
		const onbeforeclose = vi.fn();
		const dialog = mount_dialog({ onbeforeclose, closedby: 'none' });
		// jsdom has no `closedBy`
		Object.defineProperty(dialog, 'closedBy', { value: 'none' });
		assert(!press_escape(dialog));
		assert.equal(onbeforeclose.mock.calls.length, 0);
	});

	describe('accessible name', () => {
		const heading = (id?: string) =>
			createRawSnippet<[DialogContext]>((dialog) => ({
				render: () => `<h2 id="${id ?? dialog().title_id}">title</h2>`
			}));

		const get_name_attrs = (dialog: HTMLDialogElement) => [
			dialog.getAttribute('aria-labelledby'),
			dialog.getAttribute('aria-label')
		];

		test('is the heading with `title_id`', () => {
			const dialog = mount_dialog({ children: heading() });
			const { id } = dialog.querySelector('h2')!;
			assert.isNotEmpty(id);
			assert.deepEqual(get_name_attrs(dialog), [id, null]);
		});

		test('`title_id` differs between dialogs', async () => {
			const first = mount_dialog();
			const other = mount_component(Dialog as any, { children: empty_children });
			flushSync();
			const second = other.container.querySelector('dialog')!;
			assert.notStrictEqual(
				first.getAttribute('aria-labelledby'),
				second.getAttribute('aria-labelledby')
			);
			await unmount_component(other.instance, other.container);
		});

		test('is a passed `aria-label` or `aria-labelledby` instead', async () => {
			const labeled = mount_dialog({ children: heading(), 'aria-label': 'mine' });
			assert.deepEqual(get_name_attrs(labeled), [null, 'mine']);
			await unmount_component(mounted!.instance, mounted!.container);
			const labelledby = mount_dialog({ children: heading(), 'aria-labelledby': 'mine' });
			assert.deepEqual(get_name_attrs(labelledby), ['mine', null]);
		});

		describe('in DEV', () => {
			let warn: ReturnType<typeof vi.spyOn>;

			beforeEach(() => {
				vi.useFakeTimers();
				warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
			});

			afterEach(() => {
				vi.useRealTimers();
			});

			test('a dialog left open without one warns once', () => {
				mounted = mount_component(DialogShowHarness as any, {});
				flushSync();
				const dialog = mounted.container.querySelector('dialog')!;
				assert.lengthOf(warn.mock.calls, 0);
				vi.advanceTimersByTime(2000);
				assert.deepEqual(warn.mock.calls, [
					[
						'`Dialog` has no accessible name: give its heading `id={dialog.title_id}`, or pass `aria-label`',
						dialog
					]
				]);
				mounted.instance.set_show(false);
				flushSync();
				mounted.instance.set_show(true);
				flushSync();
				vi.advanceTimersByTime(10_000);
				assert.lengthOf(warn.mock.calls, 1);
			});

			const label_inside = createRawSnippet(() => ({ render: () => '<p id="inside">name</p>' }));
			const cases: Array<[label: string, props: Record<string, any>, warns: boolean]> = [
				['its heading', { children: heading() }, false],
				['a heading with another id', { children: heading('other') }, true],
				['an aria-label', { 'aria-label': 'mine' }, false],
				['a blank aria-label', { 'aria-label': ' ' }, true],
				['a title', { title: 'mine' }, false],
				[
					'an aria-labelledby inside it',
					{ 'aria-labelledby': 'none inside', children: label_inside },
					false
				],
				['an aria-labelledby in the inert page', { 'aria-labelledby': 'outside' }, true],
				['an aria-labelledby of nothing', { 'aria-labelledby': 'none' }, true],
				[
					'an empty aria-labelledby and its heading',
					{ 'aria-labelledby': '', children: heading() },
					false
				]
			];
			test.each(cases)('with %s', (_label, props, warns) => {
				const outside = document.createElement('p');
				outside.id = 'outside';
				document.body.append(outside);
				mount_dialog(props);
				vi.advanceTimersByTime(10_000);
				outside.remove();
				assert.lengthOf(warn.mock.calls, warns ? 1 : 0);
			});

			test('in a shadow root its heading there names it', async () => {
				const root = document.createElement('div').attachShadow({ mode: 'open' });
				document.body.append(root.host);
				const instance = mount(Dialog as any, { target: root, props: { children: heading() } });
				flushSync();
				assert.ok(root.querySelector('dialog h2'));
				vi.advanceTimersByTime(10_000);
				assert.lengthOf(warn.mock.calls, 0);
				await unmount(instance);
				root.host.remove();
			});

			test('a heading that loads after the dialog opens is in time', () => {
				const dialog = mount_dialog();
				vi.advanceTimersByTime(1000);
				const h2 = document.createElement('h2');
				h2.id = dialog.getAttribute('aria-labelledby')!;
				dialog.append(h2);
				vi.advanceTimersByTime(10_000);
				assert.lengthOf(warn.mock.calls, 0);
			});

			test('a dialog closed before then does not warn', async () => {
				const dialog = mount_dialog();
				dialog.close();
				vi.advanceTimersByTime(10_000);
				await unmount_component(mounted!.instance, mounted!.container);
				mount_dialog();
				await unmount_component(mounted!.instance, mounted!.container);
				mounted = null;
				vi.advanceTimersByTime(10_000);
				assert.lengthOf(warn.mock.calls, 0);
			});
		});
	});
});
