import {
	parse_color_scheme_preference,
	type ColorSchemePreference
} from '@fuzdev/fuz_css/theme.ts';
import { parse_theme, to_wire_theme, type Theme } from '@fuzdev/fuz_css/variable.ts';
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

	/**
	 * `theme` defaults to the first of fuz_css's `default_themes`, `color_scheme` to `auto`, and
	 * `contrast` to `default`. `theme` isn't validated.
	 *
	 * @throws Error when `color_scheme` or `contrast` isn't a known one
	 */
	constructor(options?: ThemeStateOptions) {
		const theme = options?.theme ?? default_themes[0]!;
		const color_scheme = options?.color_scheme ?? 'auto';
		const contrast = options?.contrast ?? 'default';
		if (parse_color_scheme_preference(color_scheme) === null) {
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
 * Puts the page in a color scheme by setting the `dark` or `light` class on the root element.
 * `auto` and `null` resolve the OS preference once, when called, so for `auto` `ThemeRoot` calls it
 * again when that changes. Does nothing on the server.
 */
export const sync_color_scheme = (color_scheme: ColorSchemePreference | null): void => {
	if (!BROWSER) return;
	const dark =
		color_scheme === 'dark' ||
		(color_scheme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
	// fixed names: fuz_css' `COLOR_SCHEME_ROOTS` selects them, and the inline no-flash
	// `COLOR_SCHEME_SCRIPT`, which the library CSP admits by hash, sets the same ones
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
): ColorSchemePreference =>
	load_from_storage(key, false, parse_color_scheme_preference) ?? fallback;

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
 * Saves a theme to storage. One in the `themes` registry is saved by its name, so a later load
 * takes the registry's current version. Any other is saved whole, trimmed to its authored fields
 * by fuz_css's `to_wire_theme`. A theme that only shares its name with one in the registry is
 * saved as that one.
 *
 * @param theme - the theme to save, or `null` to remove the saved one
 */
export const save_theme = (
	theme: Theme | null,
	themes: ReadonlyArray<Theme> = default_themes,
	key = THEME_STORAGE_KEY
): void => {
	save_to_storage(key, theme === null ? null : to_saved_theme(theme, themes), true);
};

const to_saved_theme = (theme: Theme, themes: ReadonlyArray<Theme>): SavedTheme => {
	if (themes.some((t) => t.name === theme.name)) return theme.name;
	return to_wire_theme(theme);
};

/** A theme as `save_theme` stores it: a registry theme's name, or a whole trimmed theme. */
type SavedTheme = string | Theme;

/**
 * Loads the saved theme from storage, or the `fallback` when there's none or it doesn't resolve
 * to a theme (see `parse_saved_theme`).
 */
export const load_theme = (
	themes: ReadonlyArray<Theme> = default_themes,
	fallback: Theme = themes[0] ?? default_themes[0]!,
	key = THEME_STORAGE_KEY
): Theme => load_from_storage(key, true, (value) => parse_saved_theme(value, themes)) ?? fallback;

/**
 * Resolves a value from storage, parsed from JSON, to a theme, or to `null` when it isn't one. A
 * name, or an object with the name of a theme in the registry, is that theme. Any other object is
 * its authored fields, when they parse as a `Theme`.
 */
export const parse_saved_theme = (value: unknown, themes: ReadonlyArray<Theme>): Theme | null => {
	if (typeof value === 'string') {
		return themes.find((t) => t.name === value) ?? null;
	}
	if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
	const { name } = value as Record<string, unknown>;
	return themes.find((t) => t.name === name) ?? parse_theme(to_wire_theme(value as Theme));
};

const parse_contrast = (value: unknown): ContrastPreference | null =>
	contrast_preferences.includes(value as any) ? (value as ContrastPreference) : null;
