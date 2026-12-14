import { to_theme_stance, type ResolvedTheme } from '@fuzdev/fuz_css/theme.ts';
import { default_themes } from '@fuzdev/fuz_css/themes.ts';
import type { Theme } from '@fuzdev/fuz_css/variable.ts';

// These themes' modules aren't scanned for the site's CSS, so the variables that
// only they reference are declared here - without them their button shadows drop out.
// @fuz-variables shadow_alpha_20 shadow_alpha_60 shadow_color_shroud shadow_lg shadow_inset_md

/**
 * Loaders for the themes fuz_css ships outside `default_themes`, by name.
 * Each import is a literal path so the bundler gives each theme its own chunk.
 */
const theme_loaders = new Map<string, () => Promise<Theme>>([
	['zine', async () => (await import('@fuzdev/fuz_css/themes/zine.ts')).zine_theme],
	['pebble', async () => (await import('@fuzdev/fuz_css/themes/pebble.ts')).pebble_theme],
	['parchment', async () => (await import('@fuzdev/fuz_css/themes/parchment.ts')).parchment_theme],
	['phosphor', async () => (await import('@fuzdev/fuz_css/themes/phosphor.ts')).phosphor_theme],
	['guestbook', async () => (await import('@fuzdev/fuz_css/themes/guestbook.ts')).guestbook_theme],
	['marquee', async () => (await import('@fuzdev/fuz_css/themes/marquee.ts')).marquee_theme],
	['signage', async () => (await import('@fuzdev/fuz_css/themes/signage.ts')).signage_theme]
]);

/**
 * Every theme fuz_css ships, for a picker: `default_themes` whole, and the rest
 * as name-only placeholders that `load_lazy_theme` swaps for the real theme.
 * Never apply or persist one of these directly.
 */
export const lazy_themes: Array<Theme> = [
	...default_themes,
	...Array.from(theme_loaders.keys(), (name) => ({ name, variables: [] }))
];

const import_theme_stance = () => import('@fuzdev/fuz_css/theme_stance.ts');

/**
 * Loads the theme a `lazy_themes` item stands for. A single-scheme theme also
 * waits for the stance resolver, so it doesn't first paint without its mirror.
 */
export const load_lazy_theme = async (theme: Theme): Promise<Theme> => {
	const loaded = (await theme_loaders.get(theme.name)?.()) ?? theme;
	if (to_theme_stance(loaded.scheme) !== null) await import_theme_stance();
	return loaded;
};

/**
 * Provides `ThemeRoot`'s `resolve_theme`, importing fuz_css' stance resolver
 * the first time a single-scheme theme renders, picked or restored from storage.
 * Until it arrives the theme renders without its stance mirror.
 */
export class LazyThemeResolver {
	#resolve_theme_stance: ((theme: Theme) => ResolvedTheme) | null = $state.raw(null);

	readonly resolve_theme = (theme: Theme): ResolvedTheme => {
		if (to_theme_stance(theme.scheme) === null) return { theme };
		if (this.#resolve_theme_stance) return this.#resolve_theme_stance(theme);
		void this.#load();
		return { theme };
	};

	async #load(): Promise<void> {
		this.#resolve_theme_stance = (await import_theme_stance()).resolve_theme_stance;
	}
}
