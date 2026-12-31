// @vitest-environment jsdom

/**
 * Tests for the copying entries in an open menu: the announcement of a copy, which outlasts the
 * menu, and the label of the one for selected text.
 *
 * @module
 */

import { describe, test, assert, vi, beforeEach, afterEach } from 'vitest';
import { flushSync } from 'svelte';

import { FUZ_UI_TEXTS_EN } from '#lib/fuz_ui_texts.ts';
import { read_announced } from './announce_test_helpers.ts';
import ContextmenuCopyHarness from './ContextmenuCopyHarness.svelte';
import { create_mouse_event, mount_component, unmount_component } from './test_helpers.ts';

// ResizeObserver is not currently available in jsdom
class ResizeObserverMock {
	observe = vi.fn();
	unobserve = vi.fn();
	disconnect = vi.fn();
}
vi.stubGlobal('ResizeObserver', ResizeObserverMock);

let mounted: ReturnType<typeof mount_component> | undefined;

beforeEach(() => {
	vi.useFakeTimers();
	// jsdom has no `navigator.clipboard`
	Object.defineProperty(navigator, 'clipboard', {
		value: { writeText: () => Promise.resolve() },
		configurable: true
	});
});

afterEach(async () => {
	if (mounted) await unmount_component(mounted.instance, mounted.container);
	mounted = undefined;
	vi.runAllTimers();
	vi.useRealTimers();
	delete (navigator as any).clipboard;
	vi.restoreAllMocks();
});

const query_menu = (): HTMLElement | null => document.querySelector('.contextmenu');

const get_target = (): HTMLElement => mounted!.container.querySelector('p')!;

const mount_target = (props: Record<string, any>): void => {
	mounted = mount_component(ContextmenuCopyHarness as any, props);
	flushSync();
};

const open_menu = (): void => {
	get_target().dispatchEvent(create_mouse_event('contextmenu'));
	flushSync();
	assert.ok(query_menu());
};

const wait = async (ms: number): Promise<void> => {
	await vi.advanceTimersByTimeAsync(ms);
	flushSync();
};

const click_entry = async (): Promise<void> => {
	query_menu()!.querySelector('.menuitem')!.dispatchEvent(create_mouse_event('click'));
	await wait(0);
};

const load_slowly = (text: string | null) => (): Promise<string | null> =>
	new Promise((resolve) => setTimeout(() => resolve(text), 500));

describe('ContextmenuCopyEntry in a menu', () => {
	test('announces a copy after the menu closes', async () => {
		mount_target({ copy_props: { text: 'a' } });
		open_menu();
		await click_entry();
		assert.isNull(query_menu());
		await wait(100);
		assert.strictEqual(read_announced(), 'copied');
	});

	test('announces a loaded copy after its "loading"', async () => {
		mount_target({ copy_props: { text: 'a', load_text: load_slowly('b') } });
		open_menu();
		await click_entry();
		await wait(200);
		assert.strictEqual(read_announced(), 'loading');
		await wait(300);
		assert.isNull(query_menu());
		await wait(100);
		assert.strictEqual(read_announced(), 'copied');
	});

	test('announces it where the menu opened, also when the menu closed first', async () => {
		mount_target({ copy_props: { text: 'a', load_text: load_slowly('b') } });
		open_menu();
		const { container } = mounted!;
		// jsdom never matches `:modal`
		get_target().closest = (s: string) => (s.includes(':modal') ? container : null);
		await click_entry();
		window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }));
		flushSync();
		assert.isNull(query_menu());
		await wait(600);
		assert.strictEqual(read_announced(), 'copied');
		assert.strictEqual(document.querySelector('.sr_only')?.parentNode, container);
	});

	test('announces nothing when there was nothing to copy', async () => {
		mount_target({ copy_props: { text: 'a', load_text: () => Promise.resolve(null) } });
		open_menu();
		await click_entry();
		assert.isNull(query_menu());
		await wait(200);
		assert.notOk(read_announced());
	});
});

describe('the entry for selected text', () => {
	const get_entry = (): HTMLElement => query_menu()!.querySelector('.menuitem')!;

	const open_on_selection = (props: Record<string, any> = {}): void => {
		mount_target({ copy_props: { text: 'a' }, ...props });
		window.getSelection()!.selectAllChildren(get_target());
		open_menu();
	};

	test('is labeled without a preview, by the texts', () => {
		open_on_selection({
			texts: { ...FUZ_UI_TEXTS_EN, contextmenu_copy_text: () => 'copiar texto' }
		});
		assert.strictEqual(get_entry().textContent.trim(), 'copiar texto');
	});

	test('copies the text and announces it', async () => {
		const write_text = vi.spyOn(navigator.clipboard, 'writeText');
		open_on_selection();
		await click_entry();
		assert.deepEqual(write_text.mock.calls, [['target']]);
		assert.isNull(query_menu());
		await wait(100);
		assert.strictEqual(read_announced(), 'copied');
	});

	const query_label = (): string | undefined =>
		Array.from(query_menu()!.querySelectorAll('.menuitem'), (el) => el.textContent.trim()).find(
			(text) => text === 'copy text'
		);

	test('is dropped by a `copy_entry` of `null` and not by one for `text_entry`', async () => {
		open_on_selection({ root_props: { text_entry: null } });
		assert.ok(query_label());
		await unmount_component(mounted!.instance, mounted!.container);
		open_on_selection({ root_props: { copy_entry: null } });
		assert.isUndefined(query_label());
	});

	test('is rendered by a custom `copy_entry` with the props of the default', () => {
		open_on_selection({ custom: true });
		assert.deepEqual(JSON.parse(query_menu()!.querySelector('.custom-copy')!.textContent), {
			text: 'target',
			label: 'copy text',
			show_preview: false
		});
	});

	test('shows a refused copy', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('not allowed'));
		open_on_selection();
		await click_entry();
		assert.strictEqual(get_entry().title, 'Error');
	});
});
