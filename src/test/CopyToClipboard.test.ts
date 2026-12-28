// @vitest-environment jsdom

/**
 * Tests for how `CopyToClipboard` shows and announces what its last copy came to.
 *
 * @module
 */

import { describe, test, assert, vi, beforeEach, afterEach } from 'vitest';
import { flushSync } from 'svelte';

import CopyToClipboard from '#lib/CopyToClipboard.svelte';
import { read_announced } from './announce_test_helpers.ts';
import { mount_component, unmount_component } from './test_helpers.ts';

describe('CopyToClipboard', () => {
	let mounted: ReturnType<typeof mount_component> | undefined;
	let write_text: ReturnType<typeof vi.fn<(text: string) => Promise<void>>>;

	beforeEach(() => {
		vi.useFakeTimers();
		write_text = vi.fn(() => Promise.resolve());
		// jsdom has no `navigator.clipboard`
		Object.defineProperty(navigator, 'clipboard', {
			value: { writeText: write_text },
			configurable: true
		});
		// jsdom has no Web Animations, which the icon's transition plays through
		Element.prototype.animate ??= () => ({ cancel: () => {}, finished: Promise.resolve() }) as any;
	});

	afterEach(async () => {
		if (mounted) await unmount_component(mounted.instance, mounted.container);
		mounted = undefined;
		vi.useRealTimers();
		delete (navigator as any).clipboard;
	});

	const copy = async (oncopy: () => void): Promise<HTMLButtonElement> => {
		mounted = mount_component(CopyToClipboard, {
			text: 'hi',
			copied_display_duration: 500,
			oncopy
		});
		flushSync();
		const button = mounted.container.querySelector('button');
		assert.ok(button);
		button.click();
		await vi.advanceTimersByTimeAsync(0);
		flushSync();
		return button;
	};

	test('shows a copy for its duration, and announces it', async () => {
		const oncopy = vi.fn();
		const button = await copy(oncopy);
		assert.isTrue(button.classList.contains('copied'));
		assert.strictEqual(oncopy.mock.calls.length, 1);
		await vi.advanceTimersByTimeAsync(500);
		flushSync();
		assert.isFalse(button.classList.contains('copied'));
		assert.strictEqual(read_announced(), 'copied');
		assert.strictEqual(button.getAttribute('aria-label'), 'copy to clipboard');
	});

	test('shows a failure for its duration and announces it, with no `oncopy`', async () => {
		write_text.mockRejectedValue(new Error('denied'));
		const oncopy = vi.fn();
		const button = await copy(oncopy);
		assert.isTrue(button.classList.contains('failed'));
		assert.strictEqual(oncopy.mock.calls.length, 0);
		await vi.advanceTimersByTimeAsync(500);
		flushSync();
		assert.isFalse(button.classList.contains('failed'));
		assert.strictEqual(read_announced(), 'copy failed');
	});
});
