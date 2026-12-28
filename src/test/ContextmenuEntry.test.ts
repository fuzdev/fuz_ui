// @vitest-environment jsdom

/**
 * Tests for what `ContextmenuEntry` announces while its run is pending and after it fails.
 *
 * @module
 */

import { describe, test, assert, vi, beforeEach, afterEach } from 'vitest';
import { flushSync } from 'svelte';

import { read_announced } from './announce_test_helpers.ts';
import { mount_entry, type MountedEntry } from './contextmenu_entry_test_helpers.ts';
import { create_mouse_event, unmount_component } from './test_helpers.ts';

let mounted: MountedEntry | undefined;
let settle: { resolve: (text: string | null) => void; reject: (error: Error) => void };

beforeEach(() => {
	vi.useFakeTimers();
	mounted = mount_entry({
		copy_props: {
			content: 'a',
			load_content: () =>
				new Promise<string | null>((resolve, reject) => {
					settle = { resolve, reject };
				})
		}
	});
});

afterEach(async () => {
	if (mounted) await unmount_component(mounted.instance, mounted.container);
	mounted = undefined;
	vi.runAllTimers();
	vi.useRealTimers();
	vi.restoreAllMocks();
});

const wait = async (ms: number): Promise<void> => {
	await vi.advanceTimersByTimeAsync(ms);
	flushSync();
};

const click = async (): Promise<HTMLElement> => {
	const { entry } = mounted!;
	entry.dispatchEvent(create_mouse_event('click'));
	await wait(0);
	return entry;
};

describe('ContextmenuEntry', () => {
	test('a pending run is announced, and its dots stay out of the name', async () => {
		const entry = await click();
		assert.ok(entry.querySelector('.pending-animation[aria-hidden="true"]'));
		await wait(100);
		assert.strictEqual(read_announced(), 'loading');
	});

	test('a run that settles at once is not announced as loading', async () => {
		await click();
		settle.resolve(null);
		await wait(200);
		assert.notOk(read_announced());
	});

	test("a failure announces the entry's title, again when it repeats", async () => {
		for (let i = 0; i < 2; i++) {
			const entry = await click();
			settle.reject(new Error('read failed'));
			await wait(0);
			assert.strictEqual(read_announced(), '');
			await wait(100);
			assert.strictEqual(read_announced(), 'Error: read failed');
			assert.strictEqual(entry.title, 'Error: read failed');
			assert.strictEqual(entry.querySelector('span[aria-hidden="true"]')?.textContent, '⚠️');
		}
	});

	test('a run that fails at once is announced each time', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		await unmount_component(mounted!.instance, mounted!.container);
		mounted = mount_entry({ copy_props: { content: 'a' } }); // jsdom has no clipboard to copy to
		for (let i = 0; i < 2; i++) {
			await click();
			assert.strictEqual(read_announced(), '');
			await wait(100);
			assert.strictEqual(read_announced(), 'Error');
		}
	});
});
