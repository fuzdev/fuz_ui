/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, beforeEach, afterEach, vi } from 'vitest';
import { COLOR_SCHEME_ROOTS } from '@fuzdev/fuz_css/theme.ts';
import { default_themes } from '@fuzdev/fuz_css/themes.ts';
import { ledger_theme } from '@fuzdev/fuz_css/themes/ledger.ts';
import type { Theme } from '@fuzdev/fuz_css/variable.ts';

import {
	COLOR_SCHEME_STORAGE_KEY,
	CONTRAST_STORAGE_KEY,
	load_color_scheme,
	load_contrast,
	load_theme,
	parse_saved_theme,
	save_color_scheme,
	save_contrast,
	save_theme,
	sync_color_scheme,
	THEME_STORAGE_KEY,
	ThemeState
} from '#lib/theme_state.svelte.ts';
import { stub_match_media } from './match_media_test_helpers.ts';

const default_theme = default_themes[0]!;

const custom_theme: Theme = {
	name: 'custom',
	summary: 'a custom theme',
	scheme: 'dark',
	variables: [{ name: 'hue_accent', base: '200' }]
};

const read_saved = (): unknown => {
	const saved = localStorage.getItem(THEME_STORAGE_KEY);
	return saved === null ? null : JSON.parse(saved);
};

const write_saved = (value: unknown): void => {
	localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(value));
};

beforeEach(() => {
	localStorage.clear();
});

describe('save_theme', () => {
	test('saves a registry theme by name', () => {
		save_theme(ledger_theme, default_themes);
		assert.equal(read_saved(), 'ledger');
	});

	test('a theme sharing a registry name saves as that name', () => {
		save_theme({ name: 'ledger', variables: [{ name: 'hue_accent', base: '10' }] }, default_themes);
		assert.equal(read_saved(), 'ledger');
	});

	test('saves a non-registry theme whole, trimmed to its authored fields', () => {
		save_theme({ ...custom_theme, scheme_mirror: [], extra: 1 } as Theme, default_themes);
		assert.deepEqual(read_saved(), custom_theme);
	});

	test('omits absent optional fields', () => {
		save_theme({ name: 'plain', variables: [] }, default_themes);
		assert.deepEqual(read_saved(), { name: 'plain', variables: [] });
	});

	test('null removes the saved theme', () => {
		write_saved('ledger');
		save_theme(null, default_themes);
		assert.equal(localStorage.getItem(THEME_STORAGE_KEY), null);
	});

	test('membership follows the given registry', () => {
		save_theme(custom_theme, [default_theme, custom_theme]);
		assert.equal(read_saved(), 'custom');
	});
});

describe('load_theme', () => {
	test('falls back to the registry first theme with nothing saved', () => {
		assert.equal(load_theme(), default_themes[0]);
		assert.equal(load_theme([ledger_theme]), ledger_theme);
	});

	test('falls back to the given fallback', () => {
		assert.equal(load_theme(default_themes, custom_theme), custom_theme);
	});

	test('a saved name loads the registry theme', () => {
		write_saved('ledger');
		assert.equal(load_theme(), ledger_theme);
	});

	test('a saved name not in the registry falls back', () => {
		write_saved('ledger');
		assert.equal(load_theme([default_theme]), default_theme);
	});

	test('an object named like a registry theme loads the registry theme', () => {
		write_saved({ name: 'ledger', variables: [{ name: 'hue_accent', base: '10' }] });
		assert.equal(load_theme(), ledger_theme);
	});

	test('any other object loads its authored fields', () => {
		write_saved({ ...custom_theme, scheme_mirror: [{ name: 'shade_00', base: 'red' }], extra: 1 });
		assert.deepEqual(load_theme(), custom_theme);
	});

	test('an object that does not parse falls back', () => {
		write_saved({ name: 'bad', variables: 'nope' });
		assert.equal(load_theme(), default_theme);
		write_saved({ name: 'bad', variables: [{ name: 'not a name!', base: '1' }] });
		assert.equal(load_theme(), default_theme);
		write_saved({ variables: [] });
		assert.equal(load_theme(), default_theme);
	});

	test('malformed storage falls back', () => {
		localStorage.setItem(THEME_STORAGE_KEY, '{not json');
		assert.equal(load_theme(), default_theme);
		for (const value of [null, 1, true, [], ['ledger']]) {
			write_saved(value);
			assert.equal(load_theme(), default_theme);
		}
	});

	test('round-trips through save_theme', () => {
		save_theme(ledger_theme, default_themes);
		assert.equal(load_theme(), ledger_theme);
		save_theme(custom_theme, default_themes);
		assert.deepEqual(load_theme(), custom_theme);
	});
});

describe('parse_saved_theme', () => {
	test('reads the given registry', () => {
		assert.equal(parse_saved_theme('custom', [custom_theme]), custom_theme);
		assert.equal(parse_saved_theme('custom', default_themes), null);
	});
});

describe('color scheme', () => {
	test('round-trips through storage, defaulting when unset or unknown', () => {
		assert.equal(load_color_scheme(), 'auto');
		save_color_scheme('dark');
		assert.equal(load_color_scheme(), 'dark');
		localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, 'dim');
		assert.equal(load_color_scheme(), 'auto');
		assert.equal(load_color_scheme('light'), 'light');
	});

	test('ThemeState defaults and rejects an unknown color scheme', () => {
		assert.equal(new ThemeState().color_scheme, 'auto');
		assert.throws(
			() => new ThemeState({ color_scheme: 'dim' as any }),
			/unknown color scheme: dim/
		);
	});
});

describe('contrast', () => {
	test('round-trips through storage, defaulting when unset or unknown', () => {
		assert.equal(load_contrast(), 'default');
		save_contrast('high');
		assert.equal(load_contrast(), 'high');
		localStorage.setItem(CONTRAST_STORAGE_KEY, 'low');
		assert.equal(load_contrast(), 'default');
	});

	test('ThemeState defaults, serializes, and rejects an unknown contrast', () => {
		assert.equal(new ThemeState().contrast, 'default');
		assert.equal(new ThemeState({ contrast: 'high' }).toJSON().contrast, 'high');
		assert.throws(() => new ThemeState({ contrast: 'low' as any }), /unknown contrast: low/);
	});
});

describe('sync_color_scheme', () => {
	const root = document.documentElement;

	beforeEach(() => {
		root.className = '';
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	test('puts the root in the scheme the theme CSS selects', () => {
		sync_color_scheme('dark');
		assert.ok(root.matches(COLOR_SCHEME_ROOTS.dark.explicit));
		assert.ok(!root.matches(COLOR_SCHEME_ROOTS.light.preferred));
		sync_color_scheme('light');
		assert.ok(root.matches(COLOR_SCHEME_ROOTS.light.explicit));
		assert.ok(!root.matches(COLOR_SCHEME_ROOTS.dark.preferred));
	});

	test('auto resolves the OS preference', () => {
		const media = stub_match_media();
		sync_color_scheme('auto');
		assert.ok(root.matches(COLOR_SCHEME_ROOTS.light.explicit));
		media.set_matches(true);
		sync_color_scheme('auto');
		assert.ok(root.matches(COLOR_SCHEME_ROOTS.dark.explicit));
		assert.ok(!root.matches(COLOR_SCHEME_ROOTS.light.preferred));
	});
});
