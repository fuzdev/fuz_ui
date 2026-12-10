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
	test('is a checkbox item named for the setting, and a click flips enabled', async () => {
		const onenabled = vi.fn();
		mounted = mount_entry({ toggle_label: 'thread', onenabled });
		const { entry } = mounted;
		assert.equal(entry.getAttribute('role'), 'menuitemcheckbox');
		assert.equal(entry.getAttribute('aria-checked'), 'false');
		assert.include(entry.textContent, 'thread enabled');
		assert.equal(entry.querySelector('svg'), null, 'no checkmark while unchecked');

		await click_entry(entry);
		assert.equal(onenabled.mock.calls.at(-1)?.[0], true);
		assert.equal(entry.getAttribute('aria-checked'), 'true');
		assert.include(entry.textContent, 'thread enabled', 'the text stays put');
		const checkmark = entry.querySelector('svg');
		assert.ok(checkmark, 'a checkmark while checked');
		assert.equal(checkmark.getAttribute('aria-hidden'), 'true', 'aria-checked says it already');

		await click_entry(entry);
		assert.equal(onenabled.mock.calls.at(-1)?.[0], false);
		assert.equal(entry.getAttribute('aria-checked'), 'false');
	});

	test('starts checked when enabled', () => {
		mounted = mount_entry({ toggle_label: 'part', initial_enabled: true });
		assert.equal(mounted.entry.getAttribute('aria-checked'), 'true');
	});
});
