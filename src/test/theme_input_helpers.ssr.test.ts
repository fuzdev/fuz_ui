import { describe, test, assert, vi } from 'vitest';
import type { Component } from 'svelte';
import { render } from 'svelte/server';
import { default_themes } from '@fuzdev/fuz_css/themes.ts';

import ColorSchemeInput from '#lib/ColorSchemeInput.svelte';
import ContrastInput from '#lib/ContrastInput.svelte';
import ThemeInput from '#lib/ThemeInput.svelte';
import { ThemeState } from '#lib/theme_state.svelte.ts';
import ColorSchemeInputHarness from './ColorSchemeInputHarness.svelte';

const theme = default_themes[1]!;

const get_selected = (body: string): Array<string> =>
	Array.from(body.matchAll(/<button[^>]*aria-checked="true"[^>]*>(.*?)<\/button>/gsu), (m) =>
		m[1]!.replaceAll(/<[^>]*>/g, '').trim()
	);

describe.each<[name: string, Input: Component<any, any, any>, field: string, value: unknown]>([
	['ColorSchemeInput', ColorSchemeInput, 'color_scheme', 'dark'],
	['ContrastInput', ContrastInput, 'contrast', 'high'],
	['ThemeInput', ThemeInput, 'theme', theme]
])('%s on the server', (_name, Input, field, value) => {
	const label = value === theme ? theme.name : (value as string);

	test('it renders the theme state in context, and a value in place of it', () => {
		const render_input = (props: Record<string, unknown>): Array<string> =>
			get_selected(
				render(ColorSchemeInputHarness as Component<any>, { props: { Input, field, ...props } })
					.body
			);
		assert.deepEqual(render_input({ theme_state: new ThemeState({ [field]: value }) }), [label]);
		assert.deepEqual(render_input({ theme_state: new ThemeState(), value }), [label]);
		assert.deepEqual(render_input({ owner: { [field]: value } }), [label]);
	});

	test('it sets nothing in an owner whose value is undefined', () => {
		const set = vi.fn();
		const owner = Object.defineProperty({}, field, { get: () => undefined, set });
		const theme_state = new ThemeState({ [field]: value });
		const { body } = render(ColorSchemeInputHarness as Component<any>, {
			props: { Input, field, theme_state, owner }
		});
		assert.deepEqual(get_selected(body), [label]);
		assert.deepEqual(set.mock.calls, []);
	});
});
