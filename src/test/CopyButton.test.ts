// @vitest-environment jsdom

/**
 * Tests for how `CopyButton` shows and announces what its last copy came to, and what it
 * hands to `oncopy`.
 *
 * @module
 */

import { describe, test, assert, vi, beforeEach, afterEach } from 'vitest';
import { flushSync } from 'svelte';

import CopyButton from '#lib/CopyButton.svelte';
import CopyButtonHarness from './CopyButtonHarness.svelte';
import { read_announced } from './announce_test_helpers.ts';
import { mount_component, unmount_component } from './test_helpers.ts';

describe('CopyButton', () => {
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
		mounted = mount_component(CopyButton, {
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

	test('hands `oncopy` the text it copied, when `text` changes during the write', async () => {
		let resolve_write!: () => void;
		write_text.mockReturnValue(new Promise((resolve) => (resolve_write = resolve)));
		const oncopy = vi.fn<(text: string, e: MouseEvent) => void>();
		mounted = mount_component(CopyButtonHarness, { initial_text: 'first', oncopy });
		flushSync();
		const button = mounted.container.querySelector('button');
		assert.ok(button);
		button.click();
		mounted.instance.set_text(null);
		flushSync();
		resolve_write();
		await vi.advanceTimersByTimeAsync(0);
		assert.deepEqual(write_text.mock.calls, [['first']]);
		assert.deepEqual(
			oncopy.mock.calls.map(([text]) => text),
			['first']
		);
	});
});
