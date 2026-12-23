/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, vi, afterEach, beforeEach } from 'vitest';

import { unmount_component } from './test_helpers.ts';
import { mount_entry, click_entry, type MountedEntry } from './contextmenu_entry_test_helpers.ts';

let mounted: MountedEntry | null = null;
let write_text: ReturnType<typeof vi.fn<(text: string) => Promise<void>>>;

beforeEach(() => {
	write_text = vi.fn(() => Promise.resolve());
	// jsdom has no `navigator.clipboard`
	Object.defineProperty(navigator, 'clipboard', {
		value: { writeText: write_text },
		configurable: true
	});
	vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
	delete (navigator as any).clipboard;
	vi.restoreAllMocks();
});

const mount_copy = (copy_props: Record<string, any>): HTMLElement => {
	mounted = mount_entry({ copy_props });
	return mounted.entry;
};

describe('ContextmenuCopyEntry', () => {
	test('labels itself copy with a preview of the content', () => {
		const entry = mount_copy({ content: 'hello world' });
		assert.include(entry.textContent, 'copy');
		assert.equal(entry.querySelector('small')?.textContent, 'hello world');
	});

	test('a label and a preview replace the defaults', () => {
		const entry = mount_copy({ content: 'secret', label: 'copy path', preview: 'a/b.ts' });
		assert.include(entry.textContent, 'copy path');
		assert.equal(entry.querySelector('small')?.textContent, 'a/b.ts');
	});

	test('truncates the preview to preview_limit, its suffix included', () => {
		const entry = mount_copy({ content: 'abcdefghij', preview_limit: 6 });
		assert.equal(entry.querySelector('small')?.textContent, 'abc...');
	});

	test('show_preview={false} shows no preview', () => {
		const entry = mount_copy({ content: 'hello', show_preview: false });
		assert.equal(entry.querySelector('small'), null);
	});

	test('a click writes the content, read from a thunk at click time', async () => {
		let value = 'first';
		const entry = mount_copy({ content: () => value });
		value = 'second';
		await click_entry(entry);
		assert.deepEqual(write_text.mock.calls, [['second']]);
	});

	test('a click with no content writes nothing', async () => {
		const entry = mount_copy({ content: undefined });
		await click_entry(entry);
		assert.equal(write_text.mock.calls.length, 0);
	});

	test('a click with load_content writes what it resolves to', async () => {
		const load_content = vi.fn(() => Promise.resolve('loaded text'));
		const entry = mount_copy({ content: 'stale', load_content });
		await click_entry(entry);
		assert.equal(load_content.mock.calls.length, 1);
		assert.deepEqual(write_text.mock.calls, [['loaded text']]);
	});

	test('load_content resolving to an empty string writes it', async () => {
		const entry = mount_copy({ content: 'stale', load_content: () => Promise.resolve('') });
		await click_entry(entry);
		assert.deepEqual(write_text.mock.calls, [['']]);
	});

	test('load_content resolving to null writes nothing', async () => {
		const entry = mount_copy({ content: 'stale', load_content: () => Promise.resolve(null) });
		await click_entry(entry);
		assert.equal(write_text.mock.calls.length, 0);
	});

	test('a rejected load shows its message on the entry', async () => {
		const entry = mount_copy({
			content: 'stale',
			load_content: () => Promise.reject(new Error('read failed'))
		});
		await click_entry(entry);
		assert.equal(write_text.mock.calls.length, 0);
		assert.equal(entry.title, 'Error: read failed');
	});

	test('a refused write after a load asks to copy again, and the next click writes without loading', async () => {
		const load_content = vi.fn(() => Promise.resolve('loaded text'));
		write_text.mockImplementationOnce(() => Promise.reject(new Error('no user activation')));
		const entry = mount_copy({ content: 'stale', load_content });

		await click_entry(entry);
		assert.equal(entry.title, 'Error: loaded — copy again');

		await click_entry(entry);
		assert.equal(load_content.mock.calls.length, 1, 'the second click does not load again');
		assert.deepEqual(write_text.mock.calls, [['loaded text'], ['loaded text']]);
	});

	test('a refused write shows a failure on the entry, and the next click clears it', async () => {
		write_text.mockImplementationOnce(() => Promise.reject(new Error('not allowed')));
		const entry = mount_copy({ content: 'hello' });

		await click_entry(entry);
		assert.equal(entry.title, 'Error');

		await click_entry(entry);
		assert.equal(entry.title, '');
		assert.deepEqual(write_text.mock.calls, [['hello'], ['hello']]);
	});

	test('a browser with no clipboard, as on an insecure origin, shows a failure', async () => {
		delete (navigator as any).clipboard;
		const entry = mount_copy({ content: 'hello' });
		await click_entry(entry);
		assert.equal(entry.title, 'Error');
	});

	test('a loaded text whose second write is refused too is kept for the next click', async () => {
		const load_content = vi.fn(() => Promise.resolve('loaded text'));
		const refuse = () => Promise.reject(new Error('not allowed'));
		write_text.mockImplementationOnce(refuse).mockImplementationOnce(refuse);
		const entry = mount_copy({ content: 'stale', load_content });

		await click_entry(entry);
		await click_entry(entry);
		assert.equal(entry.title, 'Error');

		await click_entry(entry);
		assert.equal(entry.title, '');
		assert.equal(load_content.mock.calls.length, 1);
		assert.equal(write_text.mock.calls.length, 3);
	});
});
