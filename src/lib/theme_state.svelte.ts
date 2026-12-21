import { color_schemes, type ColorSchemePreference } from '@fuzdev/fuz_css/theme.ts';
import { parse_theme, type Theme } from '@fuzdev/fuz_css/variable.ts';
import { default_themes } from '@fuzdev/fuz_css/themes.ts';
import { BROWSER } from 'esm-env';

import { create_context } from './context_helpers.ts';
import { load_from_storage, save_to_storage } from './storage.ts';

/**
 * A contrast setting: `default` for the theme's own contrast, or `high` for
 * fuz_css' `high_contrast_theme` composed over it. An OS preference for more
 * contrast (`prefers-contrast`) renders at least `high` under either.
 */
export type ContrastPreference = 'default' | 'high';

/** The contrast settings in picker order. */
export const contrast_preferences: Array<ContrastPreference> = ['default', 'high'];

export interface ThemeStateJson {
	theme: Theme;
	color_scheme: ColorSchemePreference;
	contrast: ContrastPreference;
}

export type ThemeStateOptions = Partial<ThemeStateJson>;

export class ThemeState {
	theme: Theme = $state.raw()!;
	color_scheme: ColorSchemePreference = $state.raw()!;
	/** Composed over `theme` where `ThemeRoot` renders it, so `theme` stays the one picked. */
	contrast: ContrastPreference = $state.raw()!;

	constructor(options?: ThemeStateOptions) {
		const theme = options?.theme ?? default_themes[0]!;
		const color_scheme = options?.color_scheme ?? 'auto';
		const contrast = options?.contrast ?? 'default';
		if (parse_color_scheme(color_scheme) === null) {
			throw Error('unknown color scheme: ' + color_scheme);
		}
		if (parse_contrast(contrast) === null) {
			throw Error('unknown contrast: ' + contrast);
		}
		this.theme = theme;
		this.color_scheme = color_scheme; // TODO `resolved_color_scheme` if auto? users could then do different things based on the final value - would not be added to `ThemeStateJson`
		this.contrast = contrast;
	}

	toJSON(): ThemeStateJson {
		return {
			theme: this.theme,
			color_scheme: this.color_scheme,
			contrast: this.contrast
		};
	}
}
export const theme_state_context = create_context<() => ThemeState>();

/**
 * Puts the page in a color scheme by setting the `dark` or `light` class on
 * the root element, which fuz_css' `COLOR_SCHEME_ROOTS` selects. The class
 * names are fixed: the inline no-flash script `COLOR_SCHEME_SCRIPT` sets the
 * same ones, and the library CSP admits it by hash. `auto` and `null` resolve
 * the OS preference once, when called.
 *
 * @param color_scheme - the color scheme preference
 */
export const sync_color_scheme = (color_scheme: ColorSchemePreference | null): void => {
	if (!BROWSER) return;
	const dark =
		color_scheme === 'dark' ||
		(color_scheme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
	document.documentElement.classList.add(dark ? 'dark' : 'light');
	document.documentElement.classList.remove(dark ? 'light' : 'dark');
};

export const COLOR_SCHEME_STORAGE_KEY = 'fuz:color-scheme';
export const CONTRAST_STORAGE_KEY = 'fuz:contrast';
export const THEME_STORAGE_KEY = 'fuz:theme';

export const save_color_scheme = (
	color_scheme: ColorSchemePreference | null,
	key = COLOR_SCHEME_STORAGE_KEY
): void => {
	save_to_storage(key, color_scheme);
};

export const load_color_scheme = (
	fallback: ColorSchemePreference = 'auto',
	key = COLOR_SCHEME_STORAGE_KEY
): ColorSchemePreference => load_from_storage(key, false, parse_color_scheme) ?? fallback;

export const save_contrast = (
	contrast: ContrastPreference | null,
	key = CONTRAST_STORAGE_KEY
): void => {
	save_to_storage(key, contrast);
};

export const load_contrast = (
	fallback: ContrastPreference = 'default',
	key = CONTRAST_STORAGE_KEY
): ContrastPreference => load_from_storage(key, false, parse_contrast) ?? fallback;

/**
 * Saves a theme to storage: a theme in the `themes` registry by its name, and
 * any other theme whole, trimmed to its authored fields (`name`, `summary`,
 * `scheme`, `variables`). Saving by name means a later load takes the
 * registry's current version, and a theme sharing a registry theme's name
 * saves as that registry theme.
 *
 * @param theme - the theme to save, or `null` to remove the saved one
 * @param themes - the app's theme registry
 * @param key - the storage key
 */
export const save_theme = (
	theme: Theme | null,
	themes: Array<Theme> = default_themes,
	key = THEME_STORAGE_KEY
): void => {
	save_to_storage(key, theme === null ? null : to_saved_theme(theme, themes), true);
};

/**
 * The value `save_theme` stores for a non-null theme.
 */
const to_saved_theme = (theme: Theme, themes: Array<Theme>): SavedTheme => {
	if (themes.some((t) => t.name === theme.name)) return theme.name;
	return trim_theme(theme);
};

/**
 * A theme as `save_theme` stores it: a registry theme's name, or a whole trimmed theme.
 */
type SavedTheme = string | Theme;

/**
 * Loads the saved theme from storage, falling back when there's none or it
 * doesn't resolve to a theme. A saved name, or an object named like a registry
 * theme, loads the registry theme of that name, and any other object its
 * authored fields when they parse as a `Theme`.
 *
 * @param themes - the app's theme registry
 * @param fallback - the theme to use when storage holds none
 * @param key - the storage key
 */
export const load_theme = (
	themes: Array<Theme> = default_themes,
	fallback: Theme = themes[0] ?? default_themes[0]!,
	key = THEME_STORAGE_KEY
): Theme => load_from_storage(key, true, (value) => parse_saved_theme(value, themes)) ?? fallback;

/**
 * Resolves a value from storage to a theme, the parsing half of `load_theme`.
 *
 * @param value - the stored value, parsed from JSON
 * @param themes - the app's theme registry
 * @returns the theme, or `null` when the value doesn't resolve to one
 */
export const parse_saved_theme = (value: unknown, themes: Array<Theme>): Theme | null => {
	if (typeof value === 'string') {
		return themes.find((t) => t.name === value) ?? null;
	}
	if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
	const { name } = value as Record<string, unknown>;
	return themes.find((t) => t.name === name) ?? parse_theme(trim_theme(value as Theme));
};

/**
 * Copies a theme's authored fields, dropping anything else it carries.
 */
const trim_theme = (theme: Theme): Theme => {
	const trimmed: Record<string, unknown> = { name: theme.name };
	if (theme.summary !== undefined) trimmed.summary = theme.summary;
	if (theme.scheme !== undefined) trimmed.scheme = theme.scheme;
	trimmed.variables = theme.variables;
	return trimmed as Theme;
};

// TODO move to fuz_css
const parse_color_scheme = (value: unknown): ColorSchemePreference | null =>
	color_schemes.includes(value as any) ? (value as ColorSchemePreference) : null;

const parse_contrast = (value: unknown): ContrastPreference | null =>
	contrast_preferences.includes(value as any) ? (value as ContrastPreference) : null;
