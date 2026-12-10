/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, vi, afterEach } from 'vitest';

import { unmount_component } from './test_helpers.ts';
import { mount_entry, click_entry, type MountedEntry } from './contextmenu_entry_test_helpers.ts';

let mounted: MountedEntry | null = null;

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
});

describe('ContextmenuToggleEntry', () => {
	test('reads what a click does, and a click flips enabled', async () => {
		const onenabled = vi.fn();
		mounted = mount_entry({ toggle_label: 'thread', onenabled });
		const { entry } = mounted;
		assert.include(entry.textContent, 'enable thread');
		await click_entry(entry);
		assert.equal(onenabled.mock.calls.at(-1)?.[0], true);
		assert.include(entry.textContent, 'disable thread');
		await click_entry(entry);
		assert.equal(onenabled.mock.calls.at(-1)?.[0], false);
		assert.include(entry.textContent, 'enable thread');
	});

	test('starts as disable when enabled', () => {
		mounted = mount_entry({ toggle_label: 'part', initial_enabled: true });
		assert.include(mounted.entry.textContent, 'disable part');
	});
});
