/**
 * @vitest-environment jsdom
 */

/**
 * The labels context reaches the components that read it, and a switch of
 * the locale its getter reads swaps their labels in place.
 *
 * @module
 */

import { describe, test, assert, afterEach, vi } from 'vitest';
import { flushSync } from 'svelte';

import { FUZ_UI_LABELS_EN, type FuzUiLabels } from '#lib/fuz_ui_labels.ts';
import LabelsHarness from './LabelsHarness.svelte';
import { ContextmenuState } from '#lib/contextmenu_state.svelte.ts';
import { mount_component, unmount_component, create_mouse_event } from './test_helpers.ts';

// ResizeObserver is not currently available in jsdom
class ResizeObserverMock {
	observe = vi.fn();
	unobserve = vi.fn();
	disconnect = vi.fn();
}
vi.stubGlobal('ResizeObserver', ResizeObserverMock);

/** Labels that name their key and values, so a test sees which label rendered. */
const LABELS_XX = Object.fromEntries(
	Object.keys(FUZ_UI_LABELS_EN).map((key) => [
		key,
		(params?: Record<string, unknown>) =>
			params ? `xx:${key}:${Object.values(params).join(',')}` : `xx:${key}`
	])
) as unknown as FuzUiLabels;

let mounted: { instance: any; container: HTMLElement } | null = null;

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
});

const mount_harness = (contextmenu?: ContextmenuState): HTMLElement => {
	mounted = mount_component(LabelsHarness as any, {
		labels_by_locale: { en: FUZ_UI_LABELS_EN, xx: LABELS_XX },
		contextmenu
	});
	flushSync();
	return mounted.container;
};

const switch_locale = (container: HTMLElement): void => {
	const button = container.querySelector('.switch-locale');
	assert(button instanceof HTMLButtonElement);
	button.dispatchEvent(create_mouse_event('click'));
	flushSync();
};

/** The text each probe reads, in render order. */
const read = (container: HTMLElement): Array<string | null> => [
	container.querySelector('.copy-to-clipboard')?.getAttribute('title') ?? null,
	container.querySelector('.hashlink')?.getAttribute('aria-label') ?? null,
	container.querySelector('.hue-input .preview')?.textContent?.trim().replace(/:$/, '') ?? null,
	container.querySelector('input[type="range"]')?.getAttribute('aria-label') ?? null,
	container.querySelectorAll('.radio-menu button')[1]?.getAttribute('title') ?? null
];

describe('fuz_ui_labels_context', () => {
	test('components read the labels set above them', () => {
		const container = mount_harness();
		assert.deepEqual(read(container), ['copy to clipboard', 'hashlink', 'hue', 'hue', 'select b']);
	});

	test('a locale switch swaps the labels in place', () => {
		const container = mount_harness();
		const radio_button = container.querySelectorAll('.radio-menu button')[1];
		switch_locale(container);
		assert.deepEqual(read(container), [
			'xx:copy_to_clipboard',
			'xx:hashlink',
			'xx:hue',
			'xx:hue',
			'xx:select_option:xx-b'
		]);
		// `RadioMenu` keys by option, so the button survives its label changing
		assert.strictEqual(container.querySelectorAll('.radio-menu button')[1], radio_button);
		switch_locale(container);
		assert.deepEqual(read(container), ['copy to clipboard', 'hashlink', 'hue', 'hue', 'select b']);
	});
});

describe('fuz_ui_labels_context in the context menu', () => {
	const open_failing = async (
		contextmenu: ContextmenuState,
		container: HTMLElement,
		message: string | undefined
	): Promise<Element> => {
		contextmenu.open(
			[
				{
					snippet: 'text' as const,
					props: {
						content: 'Run',
						icon: 'x',
						run: () => ({ ok: false as const, ...(message === undefined ? {} : { message }) })
					}
				}
			],
			100,
			200
		);
		flushSync();
		const entry = contextmenu.root_menu.items[0]!;
		assert.ok(!entry.is_menu);
		await contextmenu.activate(entry);
		flushSync();
		const item = container.querySelector('.contextmenu [role="menuitem"]');
		assert.ok(item);
		return item;
	};

	test('the menu label and a failed entry title read the labels', async () => {
		const contextmenu = new ContextmenuState();
		const container = mount_harness(contextmenu);
		switch_locale(container);
		const item = await open_failing(contextmenu, container, undefined);
		assert.strictEqual(
			container.querySelector('.contextmenu')?.getAttribute('aria-label'),
			'xx:contextmenu'
		);
		assert.strictEqual(item.getAttribute('title'), 'xx:contextmenu_error');
	});

	test('a failed entry with a message words it through the labels', async () => {
		const contextmenu = new ContextmenuState();
		const container = mount_harness(contextmenu);
		switch_locale(container);
		const item = await open_failing(contextmenu, container, 'boom');
		assert.strictEqual(item.getAttribute('title'), 'xx:contextmenu_error_message:boom');
	});
});
