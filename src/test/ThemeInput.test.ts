/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, vi, afterEach } from 'vitest';
import { flushSync } from 'svelte';
import type { Theme } from '@fuzdev/fuz_css/variable.ts';
import { default_themes } from '@fuzdev/fuz_css/themes.ts';

import { ThemeState } from '#lib/theme_state.svelte.ts';
import ThemeInputHarness from './ThemeInputHarness.svelte';
import ThemeInputOwnerHarness from './ThemeInputOwnerHarness.svelte';
import { mount_component, unmount_component } from './test_helpers.ts';

let mounted: { instance: any; container: HTMLElement } | null = null;

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
});

const mount_input = (props: Record<string, any>): HTMLElement => {
	mounted = mount_component(ThemeInputHarness as any, props);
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

const [base, other] = default_themes as [Theme, Theme];

describe('ThemeInput', () => {
	test('a click sets the theme state in context, then calls onselect', () => {
		const theme_state = new ThemeState({ theme: base });
		const onselect = vi.fn(() => {
			assert.strictEqual(theme_state.theme, other);
		});
		const container = mount_input({ theme_state, onselect });
		assert.deepEqual(get_selected(container), [base.name]);
		click_option(container, other.name);
		assert.deepEqual(get_selected(container), [other.name]);
		assert.deepEqual(onselect.mock.calls, [[other]]);
	});

	test('a passed value is set in place of the theme state', () => {
		const theme_state = new ThemeState({ theme: base });
		const value = new ThemeState({ theme: other });
		const container = mount_input({ theme_state, value });
		assert.deepEqual(get_selected(container), [other.name]);
		click_option(container, base.name);
		assert.deepEqual(get_selected(container), [base.name]);
		assert.strictEqual(value.theme, base);
		click_option(container, other.name);
		assert.strictEqual(theme_state.theme, base);
	});

	test('an equal copy of a theme selects it', () => {
		const container = mount_input({
			theme_state: new ThemeState(),
			value: { theme: { ...other } }
		});
		assert.deepEqual(get_selected(container), [other.name]);
	});

	test('onedit is called with the theme of its button, and selects nothing', () => {
		const onselect = vi.fn();
		const onedit = vi.fn();
		const theme_state = new ThemeState({ theme: base });
		const container = mount_input({ theme_state, enable_editing: true, onselect, onedit });
		const edits = container.querySelectorAll<HTMLButtonElement>('button:not([role])');
		assert.lengthOf(edits, default_themes.length);
		edits[1]!.click();
		flushSync();
		assert.deepEqual(onedit.mock.calls, [[other]]);
		assert.lengthOf(onselect.mock.calls, 0);
		assert.strictEqual(theme_state.theme, base);
	});

	describe('with a value the owner makes in its markup', () => {
		const third: Theme = { name: 'third', variables: [] };
		const themes = [base, other, third];

		const mount_owner = (accepted: Array<Theme>): HTMLElement => {
			mounted = mount_component(ThemeInputOwnerHarness as any, {
				initial_theme: base,
				initial_themes: themes,
				accepts: (theme: Theme) => accepted.some((t) => t.name === theme.name)
			});
			flushSync();
			return mounted.container;
		};

		const set_themes = (value: Array<Theme>): void => {
			mounted!.instance.set_themes(value);
			flushSync();
		};

		test('a refused theme leaves the owner’s selected', () => {
			const container = mount_owner([third]);
			click_option(container, other.name);
			assert.deepEqual(get_selected(container), [base.name]);
			click_option(container, third.name);
			assert.deepEqual(get_selected(container), [third.name]);
			click_option(container, other.name);
			assert.deepEqual(get_selected(container), [third.name]);
		});

		test.each<[label: string, next: Array<Theme>]>([
			['new objects', themes.map((t) => ({ ...t }))],
			['a new object for the refused one', [base, { ...other }, third]],
			['a new object for the owner’s', [{ ...base }, other, third]],
			['one more', [...themes, { ...third, name: 'fourth' }]]
		])('after a refusal, `themes` with %s leaves the owner’s selected', (_label, next) => {
			const container = mount_owner([]);
			click_option(container, other.name);
			set_themes(next);
			assert.deepEqual(get_selected(container), [base.name]);
		});

		test('after a refusal, `themes` emptied and filled again leaves the owner’s selected', () => {
			const container = mount_owner([]);
			click_option(container, other.name);
			set_themes([]);
			set_themes(themes);
			assert.lengthOf(container.querySelectorAll('[role="menuitemradio"]'), themes.length);
			assert.deepEqual(get_selected(container), [base.name]);
		});
	});
});
