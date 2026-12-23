/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, vi, afterEach, beforeEach } from 'vitest';
import { flushSync } from 'svelte';
import { fromStore, writable } from 'svelte/store';
import { default_themes } from '@fuzdev/fuz_css/themes.ts';
import { ledger_theme } from '@fuzdev/fuz_css/themes/ledger.ts';
import { phosphor_theme } from '@fuzdev/fuz_css/themes/phosphor.ts';
import { resolve_theme_stance } from '@fuzdev/fuz_css/theme_stance.ts';

import {
	COLOR_SCHEME_STORAGE_KEY,
	CONTRAST_STORAGE_KEY,
	THEME_STORAGE_KEY,
	ThemeState
} from '#lib/theme_state.svelte.ts';
import ThemeRootHarness from './ThemeRootHarness.svelte';
import { mount_component, unmount_component } from './test_helpers.ts';
import { stub_match_media, type MatchMediaStub } from './match_media_test_helpers.ts';

// a variable in phosphor's stance mirror that phosphor itself doesn't set,
// so it renders only when the theme is resolved
const MIRROR_ONLY_VARIABLE = '--palette_lightness_00:';

const default_theme = default_themes[0]!;

let mounted: { instance: any; container: HTMLElement } | null = null;
let media: MatchMediaStub;

beforeEach(() => {
	localStorage.clear();
	document.documentElement.className = '';
	media = stub_match_media();
});

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

const mount_root = (props: Record<string, any> = {}): HTMLElement => {
	mounted = mount_component(ThemeRootHarness as any, props);
	flushSync();
	return mounted.container;
};

const get_style = (container: HTMLElement): string =>
	container.querySelector('[data-testid="style"]')!.textContent;

describe('ThemeRoot', () => {
	test('the default theme renders no style', () => {
		assert.equal(get_style(mount_root()), '');
	});

	test('a registry theme saved by name renders', () => {
		localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify('ledger'));
		const container = mount_root();
		assert.include(get_style(container), '@layer fuz.theme');
		assert.equal(container.querySelector('[data-testid="theme_name"]')!.textContent, 'ledger');
	});

	test('a stanced registry theme without a resolver throws', () => {
		assert.throws(
			() => mount_root({ themes: [default_theme, phosphor_theme] }),
			/"phosphor" in `themes`.*resolve_theme/
		);
	});

	test('a stanced theme_fallback without a resolver throws', () => {
		assert.throws(
			() => mount_root({ themes: default_themes, theme_fallback: phosphor_theme }),
			/"phosphor" in `theme_fallback`/
		);
	});

	test('a stanced registry theme with a resolver renders its mirror', () => {
		localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify('phosphor'));
		const style = get_style(
			mount_root({
				themes: [default_theme, phosphor_theme],
				resolve_theme: resolve_theme_stance
			})
		);
		assert.include(style, 'color-scheme: dark');
		assert.include(style, MIRROR_ONLY_VARIABLE);
	});

	test('the resolver passes a dual-scheme theme through', () => {
		localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify('ledger'));
		const resolve_theme = vi.fn(resolve_theme_stance);
		const style = get_style(mount_root({ resolve_theme }));
		assert.equal(resolve_theme.mock.calls[0]![0], ledger_theme);
		assert.include(style, '@layer fuz.theme');
		assert.notInclude(style, MIRROR_ONLY_VARIABLE);
	});

	test('a stanced theme from storage without a resolver logs once and renders', () => {
		const error = vi.spyOn(console, 'error').mockImplementation(() => {});
		localStorage.setItem(
			THEME_STORAGE_KEY,
			JSON.stringify({
				name: 'saved_dark',
				scheme: 'dark',
				variables: [{ name: 'hue_accent', base: '200' }]
			})
		);
		const style = get_style(mount_root());
		assert.equal(error.mock.calls.length, 1);
		assert.include(String(error.mock.calls[0]![0]), '"saved_dark"');
		assert.include(style, '--hue_accent: 200');
		assert.include(style, 'color-scheme: dark');
		assert.notInclude(style, MIRROR_ONLY_VARIABLE);
	});

	test('the color scheme applies on mount without saving', () => {
		mount_root({ theme_state: new ThemeState({ color_scheme: 'dark' }) });
		assert.ok(document.documentElement.classList.contains('dark'));
		assert.ok(!document.documentElement.classList.contains('light'));
		assert.equal(localStorage.getItem(COLOR_SCHEME_STORAGE_KEY), null);
	});

	test('the auto color scheme follows the OS on mount', () => {
		media.set_matches(true);
		mount_root({ theme_state: new ThemeState({ color_scheme: 'auto' }) });
		assert.ok(document.documentElement.classList.contains('dark'));
		assert.equal(localStorage.getItem(COLOR_SCHEME_STORAGE_KEY), null);
	});

	test('a changed color scheme applies and saves', () => {
		const theme_state = new ThemeState({ color_scheme: 'dark' });
		mount_root({ theme_state });
		theme_state.color_scheme = 'light';
		flushSync();
		assert.ok(document.documentElement.classList.contains('light'));
		assert.ok(!document.documentElement.classList.contains('dark'));
		assert.equal(localStorage.getItem(COLOR_SCHEME_STORAGE_KEY), 'light');
	});

	test('contrast composes over the picked theme, the default one included', () => {
		const theme_state = new ThemeState({ contrast: 'high' });
		const container = mount_root({ theme_state });
		assert.include(get_style(container), '--contrast: ');
		theme_state.theme = ledger_theme;
		flushSync();
		assert.include(get_style(container), '--contrast: ');
		assert.strictEqual(theme_state.theme, ledger_theme);
		theme_state.contrast = 'default';
		flushSync();
		assert.notInclude(get_style(container), '--contrast: ');
		assert.equal(localStorage.getItem(CONTRAST_STORAGE_KEY), 'default');
	});

	test('a saved contrast loads', () => {
		localStorage.setItem(CONTRAST_STORAGE_KEY, 'high');
		assert.include(get_style(mount_root()), '--contrast: ');
	});

	test('contrast keeps a stanced theme its mirror, resolving the picked theme', () => {
		const resolve_theme = vi.fn(resolve_theme_stance);
		const theme_state = new ThemeState({ theme: phosphor_theme, contrast: 'high' });
		const style = get_style(mount_root({ theme_state, resolve_theme }));
		assert.strictEqual(resolve_theme.mock.calls[0]![0], phosphor_theme);
		assert.include(style, MIRROR_ONLY_VARIABLE);
		assert.include(style, '--contrast: ');
	});

	test('a new themes array does not re-save an unchanged theme', () => {
		const save_theme = vi.fn();
		const theme_state = new ThemeState({ theme: default_theme, color_scheme: 'auto' });
		const themes = writable(default_themes);
		const themes_ref = fromStore(themes);
		mount_root({
			save_theme,
			theme_state,
			get themes() {
				return themes_ref.current;
			}
		});
		assert.equal(save_theme.mock.calls.length, 0);
		theme_state.theme = ledger_theme;
		flushSync();
		assert.equal(save_theme.mock.calls.length, 1);
		themes.set([...default_themes]);
		flushSync();
		assert.equal(save_theme.mock.calls.length, 1);
		theme_state.theme = default_theme;
		flushSync();
		assert.equal(save_theme.mock.calls.length, 2);
		assert.notEqual(
			save_theme.mock.calls[1]![1],
			default_themes,
			'saves against the current registry'
		);
	});

	test('a new themes array keeps the default theme state', () => {
		const save_theme = vi.fn();
		const themes = writable(default_themes);
		const themes_ref = fromStore(themes);
		const container = mount_root({
			save_theme,
			load_theme: () => ledger_theme,
			// a second load differs, so a state made again would show
			load_contrast: vi.fn(() => 'default').mockReturnValueOnce('high'),
			get themes() {
				return themes_ref.current;
			}
		});
		assert.include(get_style(container), '--contrast: ');
		themes.set([...default_themes]);
		flushSync();
		assert.include(get_style(container), '--contrast: ', 'the state is the one made on mount');
		assert.equal(save_theme.mock.calls.length, 0);
	});
});
