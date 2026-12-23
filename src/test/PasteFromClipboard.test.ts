// @vitest-environment jsdom

/**
 * Tests for what `PasteFromClipboard` hands to `onclipboardtext` and `onerror`.
 *
 * @module
 */

import { describe, test, assert, vi, beforeEach, afterEach } from 'vitest';

import PasteFromClipboard from '#lib/PasteFromClipboard.svelte';
import { mount_component, unmount_component } from './test_helpers.ts';

describe('PasteFromClipboard', () => {
	let mounted: ReturnType<typeof mount_component> | undefined;
	let read_text: ReturnType<typeof vi.fn<() => Promise<string>>>;

	beforeEach(() => {
		read_text = vi.fn(() => Promise.resolve('hi'));
		// jsdom has no `navigator.clipboard`
		Object.defineProperty(navigator, 'clipboard', {
			value: { readText: read_text },
			configurable: true
		});
	});

	afterEach(async () => {
		if (mounted) await unmount_component(mounted.instance, mounted.container);
		mounted = undefined;
		delete (navigator as any).clipboard;
	});

	const paste = async (
		onclipboardtext: (text: string) => void,
		onerror: (error: Error) => void
	): Promise<void> => {
		mounted = mount_component(PasteFromClipboard, {
			onclipboardtext,
			// the prop's type also takes in the button's own `onerror`, an event handler
			onerror: onerror as any
		});
		const button = mounted.container.querySelector('button');
		assert.ok(button);
		button.click();
		await new Promise((resolve) => setTimeout(resolve, 0));
	};

	test('passes the text to `onclipboardtext`', async () => {
		const onclipboardtext = vi.fn();
		const onerror = vi.fn();
		await paste(onclipboardtext, onerror);
		assert.deepEqual(onclipboardtext.mock.calls, [['hi']]);
		assert.deepEqual(onerror.mock.calls, []);
	});

	test('passes a refused read to `onerror`', async () => {
		const error = new Error('denied');
		read_text.mockRejectedValue(error);
		const onclipboardtext = vi.fn();
		const onerror = vi.fn();
		await paste(onclipboardtext, onerror);
		assert.deepEqual(onclipboardtext.mock.calls, []);
		assert.deepEqual(onerror.mock.calls, [[error]]);
	});
});
