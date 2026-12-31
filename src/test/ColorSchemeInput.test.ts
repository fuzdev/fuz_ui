/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, vi, afterEach } from 'vitest';
import { flushSync } from 'svelte';

import ColorSchemeInput from '#lib/ColorSchemeInput.svelte';
import ContrastInput from '#lib/ContrastInput.svelte';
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

describe.each([
	{
		name: 'ColorSchemeInput',
		Input: ColorSchemeInput,
		field: 'color_scheme',
		a: 'auto',
		b: 'dark'
	},
	{ name: 'ContrastInput', Input: ContrastInput, field: 'contrast', a: 'default', b: 'high' }
] as const)('$name', ({ name, Input, field, a, b }) => {
	/** Mounts the input, where `a` is the theme state's default and `b` another option. */
	const mount_input = (props: Record<string, any>): HTMLElement => {
		mounted = mount_component(ColorSchemeInputHarness as any, { Input, field, ...props });
		flushSync();
		return mounted.container;
	};

	test('a click sets the theme state in context, then calls onselect', () => {
		const theme_state = new ThemeState();
		const onselect = vi.fn(() => {
			assert.strictEqual(theme_state[field], b);
		});
		const container = mount_input({ theme_state, onselect });
		assert.deepEqual(get_selected(container), [a]);
		click_option(container, b);
		assert.deepEqual(get_selected(container), [b]);
		assert.deepEqual(onselect.mock.calls, [[b]]);
	});

	test('it follows the theme state in context to another instance', () => {
		const theme_state = new ThemeState();
		const next = new ThemeState({ [field]: b });
		const container = mount_input({ theme_state });
		mounted!.instance.set_theme_state(next);
		flushSync();
		assert.deepEqual(get_selected(container), [b]);
		click_option(container, a);
		assert.strictEqual(next[field], a);
		click_option(container, b);
		assert.strictEqual(next[field], b);
		assert.strictEqual(theme_state[field], a);
	});

	test('a bound value is set in place of the theme state', () => {
		const theme_state = new ThemeState();
		const owner = new ThemeState({ [field]: b });
		const container = mount_input({ theme_state, owner });
		assert.deepEqual(get_selected(container), [b]);
		click_option(container, a);
		assert.strictEqual(owner[field], a);
		click_option(container, b);
		assert.deepEqual(get_selected(container), [b]);
		assert.strictEqual(owner[field], b);
		assert.strictEqual(theme_state[field], a);
	});

	test('an unbound value is shown and a pick shows, with no theme state set', () => {
		const theme_state = new ThemeState({ [field]: b });
		const onselect = vi.fn();
		const container = mount_input({ theme_state, value: b, onselect });
		assert.deepEqual(get_selected(container), [b]);
		click_option(container, a);
		assert.deepEqual(get_selected(container), [a]);
		assert.deepEqual(onselect.mock.calls, [[a]]);
		assert.strictEqual(theme_state[field], b);
	});

	test('a value needs no theme state in context, and without one it throws', () => {
		const container = mount_input({ value: b });
		assert.deepEqual(get_selected(container), [b]);
		assert.throws(
			() => mount_component(ColorSchemeInputHarness as any, { Input, field }),
			`\`${name}\` without a \`value\` requires \`theme_state_context\`, which \`ThemeRoot\` sets`
		);
	});

	test('binding an undefined value throws, and leaves the theme state', () => {
		const theme_state = new ThemeState();
		assert.throws(
			() =>
				mount_component(ColorSchemeInputHarness as any, {
					Input,
					field,
					theme_state,
					owner: { [field]: undefined }
				}),
			/props_invalid_value/
		);
		assert.strictEqual(theme_state[field], a);
	});

	test('a pick that an owner refuses calls onselect, and leaves the tab stop on its own', () => {
		const onselect = vi.fn();
		const owner = {
			get [field](): string {
				return a;
			},
			set [field](_: string) {}
		};
		const container = mount_input({ owner, onselect });
		const get_radio = (text: string): HTMLButtonElement =>
			Array.from(container.querySelectorAll<HTMLButtonElement>('[role="radio"]')).find(
				(r) => r.textContent.trim() === text
			)!;
		get_radio(b).focus();
		get_radio(b).click();
		get_radio(b).blur();
		flushSync();
		assert.deepEqual(get_selected(container), [a]);
		assert.strictEqual(get_radio(a).tabIndex, 0);
		assert.strictEqual(get_radio(b).tabIndex, -1);
		assert.deepEqual(onselect.mock.calls, [[b]]);
	});
});
