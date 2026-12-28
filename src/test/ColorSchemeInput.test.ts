/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, vi, afterEach } from 'vitest';
import { flushSync } from 'svelte';

import { ThemeState } from '#lib/theme_state.svelte.ts';
import ColorSchemeInputHarness from './ColorSchemeInputHarness.svelte';
import { mount_component, unmount_component } from './test_helpers.ts';

let mounted: { instance: any; container: HTMLElement } | null = null;

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
});

const mount_input = (props: Record<string, any>): HTMLElement => {
	mounted = mount_component(ColorSchemeInputHarness as any, props);
	flushSync();
	return mounted.container;
};

const click_option = (container: HTMLElement, text: string): void => {
	const button = Array.from(container.querySelectorAll('button')).find(
		(b) => b.textContent.trim() === text
	);
	assert.ok(button);
	button.click();
	flushSync();
};

const get_selected = (container: HTMLElement): Array<string> =>
	Array.from(container.querySelectorAll('[aria-checked="true"]'), (b) => b.textContent.trim());

describe('ColorSchemeInput', () => {
	test('a click sets the theme state in context, then calls onselect', () => {
		const theme_state = new ThemeState();
		const onselect = vi.fn(() => {
			assert.strictEqual(theme_state.color_scheme, 'dark');
		});
		const container = mount_input({ theme_state, onselect });
		assert.deepEqual(get_selected(container), ['auto']);
		click_option(container, 'dark');
		assert.deepEqual(get_selected(container), ['dark']);
		assert.deepEqual(onselect.mock.calls, [['dark']]);
	});

	test('a passed value is set in place of the theme state', () => {
		const theme_state = new ThemeState();
		const value = new ThemeState({ color_scheme: 'light' });
		const container = mount_input({ theme_state, value });
		assert.deepEqual(get_selected(container), ['light']);
		click_option(container, 'dark');
		assert.deepEqual(get_selected(container), ['dark']);
		assert.strictEqual(value.color_scheme, 'dark');
		assert.strictEqual(theme_state.color_scheme, 'auto');
	});

	test('a pick that an owner refuses leaves the tab stop on its own', () => {
		// a plain object takes the write and tells no one, as one made in markup does
		const value = { color_scheme: 'light' };
		const container = mount_input({ theme_state: new ThemeState(), value });
		const [light, dark] = container.querySelectorAll<HTMLButtonElement>('[role="radio"]');
		dark!.focus();
		dark!.click();
		dark!.blur();
		flushSync();
		assert.deepEqual(get_selected(container), ['light']);
		assert.strictEqual(light!.tabIndex, 0);
		assert.strictEqual(dark!.tabIndex, -1);
	});
});
