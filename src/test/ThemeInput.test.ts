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
import { create_keyboard_event, mount_component, unmount_component } from './test_helpers.ts';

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

/** The names of the checked themes, which have the class `selected` too. */
const get_selected = (container: HTMLElement): Array<string> => {
	const to_names = (selector: string): Array<string> =>
		Array.from(container.querySelectorAll(selector), (b) => b.textContent.trim());
	const checked = to_names('[aria-checked="true"]');
	assert.deepEqual(to_names('.selected'), checked);
	return checked;
};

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

	test('a click on the selected theme calls onselect, since another object can have its name', () => {
		const onselect = vi.fn();
		const container = mount_input({ theme_state: new ThemeState({ theme: base }), onselect });
		click_option(container, base.name);
		assert.deepEqual(onselect.mock.calls, [[base]]);
	});

	test('a bound value is set in place of the theme state', () => {
		const theme_state = new ThemeState({ theme: base });
		const owner = new ThemeState({ theme: other });
		const container = mount_input({ theme_state, owner });
		assert.deepEqual(get_selected(container), [other.name]);
		click_option(container, base.name);
		assert.deepEqual(get_selected(container), [base.name]);
		assert.strictEqual(owner.theme, base);
		click_option(container, other.name);
		assert.strictEqual(owner.theme, other);
		assert.strictEqual(theme_state.theme, base);
	});

	test('an unbound value is shown and a pick shows, with no theme state set', () => {
		const theme_state = new ThemeState({ theme: base });
		const onselect = vi.fn();
		const container = mount_input({ theme_state, value: other, onselect });
		assert.deepEqual(get_selected(container), [other.name]);
		click_option(container, base.name);
		assert.deepEqual(get_selected(container), [base.name]);
		assert.deepEqual(onselect.mock.calls, [[base]]);
	});

	test('a value needs no theme state in context, and without one it throws', () => {
		const container = mount_input({ value: other });
		assert.deepEqual(get_selected(container), [other.name]);
		assert.throws(
			() => mount_component(ThemeInputHarness as any, {}),
			'`ThemeInput` without a `value` requires `theme_state_context`, which `ThemeRoot` sets'
		);
	});

	test('binding an undefined value throws, and leaves the theme state', () => {
		const theme_state = new ThemeState();
		const initial = theme_state.theme;
		assert.throws(
			() => mount_component(ThemeInputHarness as any, { theme_state, owner: { theme: undefined } }),
			/props_invalid_value/
		);
		assert.strictEqual(theme_state.theme, initial);
	});

	test('an equal copy of a theme selects it', () => {
		const container = mount_input({
			theme_state: new ThemeState(),
			value: { ...other }
		});
		assert.deepEqual(get_selected(container), [other.name]);
	});

	test('the edit buttons have no native title', () => {
		const container = mount_input({ theme_state: new ThemeState(), enable_editing: true });
		assert.isNull(container.querySelector('[title]'));
	});

	test('onedit is called with the theme of its button, and selects nothing', () => {
		const onselect = vi.fn();
		const onedit = vi.fn();
		const theme_state = new ThemeState({ theme: base });
		const container = mount_input({ theme_state, enable_editing: true, onselect, onedit });
		const edits = container.querySelectorAll<HTMLButtonElement>('button:not([role])');
		assert.deepEqual(
			Array.from(edits, (e) => e.ariaLabel),
			default_themes.map((t) => `edit ${t.name}`)
		);
		edits[1]!.click();
		flushSync();
		assert.deepEqual(onedit.mock.calls, [[other]]);
		assert.lengthOf(onselect.mock.calls, 0);
		assert.strictEqual(theme_state.theme, base);
	});

	const press = (key: string): KeyboardEvent => {
		const event = create_keyboard_event(key);
		document.activeElement!.dispatchEvent(event);
		flushSync();
		return event;
	};

	/** The names of the themes in the tab order. */
	const get_tab_stops = (container: HTMLElement): Array<string> =>
		Array.from(container.querySelectorAll<HTMLButtonElement>('[role="radio"]'))
			.filter((b) => b.tabIndex === 0)
			.map((b) => b.textContent.trim());

	test('an arrow key goes to the next theme as a click does, past the edit buttons', () => {
		const onselect = vi.fn();
		const theme_state = new ThemeState({ theme: base });
		const container = mount_input({ theme_state, enable_editing: true, onselect });
		assert.deepEqual(get_tab_stops(container), [base.name]);
		container.querySelector<HTMLButtonElement>('[role="radio"]')!.focus();
		press('ArrowDown');
		assert.strictEqual(document.activeElement!.textContent.trim(), other.name);
		assert.strictEqual(theme_state.theme, other);
		assert.deepEqual(onselect.mock.calls, [[other]]);
		assert.deepEqual(get_tab_stops(container), [other.name]);
	});

	test('the tab stop goes to the first theme with none of them selected', () => {
		const container = mount_input({
			theme_state: new ThemeState(),
			value: { name: 'unlisted', variables: [] }
		});
		assert.deepEqual(get_selected(container), []);
		assert.deepEqual(get_tab_stops(container), [base.name]);
	});

	test('an edit button takes no arrow key', () => {
		const theme_state = new ThemeState({ theme: base });
		const container = mount_input({ theme_state, enable_editing: true });
		const edit = container.querySelector<HTMLButtonElement>('button:not([role])')!;
		edit.focus();
		assert.notOk(press('ArrowDown').defaultPrevented);
		assert.strictEqual(document.activeElement, edit);
		assert.strictEqual(theme_state.theme, base);
	});

	describe('with an owner of its own', () => {
		const third: Theme = { name: 'third', variables: [] };
		const themes = [base, other, third];

		/** An owner that starts with `base` and refuses every pick but `third`. */
		const create_refusing_owner = (): { theme: Theme } => {
			const state = new ThemeState({ theme: base });
			return {
				get theme() {
					return state.theme;
				},
				set theme(theme) {
					if (theme === third) state.theme = theme;
				}
			};
		};

		const mount_owner = (owner: { theme: Theme }): HTMLElement => {
			mounted = mount_component(ThemeInputOwnerHarness as any, { owner, initial_themes: themes });
			flushSync();
			return mounted.container;
		};

		const set_themes = (value: Array<Theme>): void => {
			mounted!.instance.set_themes(value);
			flushSync();
		};

		test('a refused theme leaves the owner’s selected', () => {
			const container = mount_owner(create_refusing_owner());
			click_option(container, other.name);
			assert.deepEqual(get_selected(container), [base.name]);
			click_option(container, third.name);
			assert.deepEqual(get_selected(container), [third.name]);
			click_option(container, other.name);
			assert.deepEqual(get_selected(container), [third.name]);
		});

		test('a theme refused by key keeps the focus, the tab stop on the owner’s', () => {
			const container = mount_owner(create_refusing_owner());
			container.querySelector<HTMLButtonElement>('[role="radio"]')!.focus();
			press('ArrowDown');
			assert.strictEqual(document.activeElement!.textContent.trim(), other.name);
			assert.deepEqual(get_selected(container), [base.name]);
			assert.deepEqual(get_tab_stops(container), [base.name]);
		});

		test.each<[label: string, next: Array<Theme>]>([
			['new objects', themes.map((t) => ({ ...t }))],
			['a new object for the picked one', [base, { ...other }, third]],
			['a new object for the first', [{ ...base }, other, third]],
			['one more', [...themes, { ...third, name: 'fourth' }]]
		])(
			'after a pick written to an object that tells no one, `themes` with %s selects no other',
			(_label, next) => {
				const container = mount_owner({ theme: base });
				click_option(container, other.name);
				set_themes(next);
				assert.deepEqual(get_selected(container), [base.name]);
			}
		);

		test('after such a pick, `themes` emptied and filled again selects no other', () => {
			const container = mount_owner({ theme: base });
			click_option(container, other.name);
			set_themes([]);
			set_themes(themes);
			assert.lengthOf(container.querySelectorAll('[role="radio"]'), themes.length);
			assert.deepEqual(get_selected(container), [base.name]);
		});
	});
});
