<!--
@component

Provides the page's theme, color scheme, and contrast through `theme_state_context`. It renders
the selected theme's CSS in the document's head, and saves a preference when it changes. Mount it
once, around the whole page.
-->
<script lang="ts" module>
	import type { Theme } from '@fuzdev/fuz_css/variable.ts';
	import { high_contrast_theme } from '@fuzdev/fuz_css/themes/high_contrast.ts';

	import {
		load_color_scheme as default_load_color_scheme,
		save_color_scheme as default_save_color_scheme,
		sync_color_scheme as default_sync_color_scheme,
		load_contrast as default_load_contrast,
		save_contrast as default_save_contrast,
		save_theme as default_save_theme,
		load_theme as default_load_theme,
		theme_state_context,
		ThemeState,
		type ContrastPreference
	} from './theme_state.svelte.ts';

	let mounted = false;

	/**
	 * The theme each contrast preference composes over the selected one. The type makes a new
	 * preference an error until it names its theme.
	 */
	const contrast_modifier_themes: Record<Exclude<ContrastPreference, 'default'>, Theme> = {
		high: high_contrast_theme
	};
</script>

<script lang="ts">
	import { onMount, untrack, type Snippet } from 'svelte';
	import {
		compose_themes,
		render_theme_style,
		to_theme_stance,
		type ResolvedTheme
	} from '@fuzdev/fuz_css/theme.ts';
	import { default_themes } from '@fuzdev/fuz_css/themes.ts';
	import { DEV } from 'esm-env';

	import { effect_with_count } from './rune_helpers.svelte.ts';

	const {
		sync_color_scheme = default_sync_color_scheme,
		load_color_scheme = default_load_color_scheme,
		save_color_scheme = default_save_color_scheme,
		load_contrast = default_load_contrast,
		save_contrast = default_save_contrast,
		load_theme = default_load_theme,
		save_theme = default_save_theme,
		themes = default_themes,
		resolve_theme,
		theme_fallback,
		// `untrack`, because a prop's default reruns when a prop it read changes
		theme_state = untrack(
			() =>
				new ThemeState({
					theme: load_theme(themes, theme_fallback),
					color_scheme: load_color_scheme(),
					contrast: load_contrast()
				})
		),
		children
	}: {
		sync_color_scheme?: typeof default_sync_color_scheme;
		load_color_scheme?: typeof default_load_color_scheme;
		save_color_scheme?: typeof default_save_color_scheme;
		load_contrast?: typeof default_load_contrast;
		save_contrast?: typeof default_save_contrast;
		load_theme?: typeof default_load_theme;
		save_theme?: typeof default_save_theme;
		/**
		 * The app's theme registry. Themes in it persist by name, so a later load
		 * takes the registry's current version.
		 * @default default_themes
		 */
		themes?: Array<Theme>;
		/**
		 * Resolves a theme's derived data for rendering. Inject
		 * `resolve_theme_stance` from `@fuzdev/fuz_css/theme_stance.ts` when the app
		 * ships a single-scheme (stanced) theme, which renders its stance mirror
		 * only through it. Construction throws when `themes` or `theme_fallback`
		 * holds a stanced theme and this is absent.
		 */
		resolve_theme?: (theme: Theme) => ResolvedTheme;
		/**
		 * The theme used when storage holds none. When absent, `load_theme` falls
		 * back to the first of `themes`, or the first of `default_themes` when `themes`
		 * is empty.
		 */
		theme_fallback?: Theme | undefined;
		/**
		 * The selected theme, color scheme, and contrast. Defaults to a `ThemeState` with the
		 * saved ones, read by the `load_*` props.
		 */
		theme_state?: ThemeState;
		/**
		 * The page. `style` is the selected theme's CSS, already rendered in the head, and
		 * `theme_style_html` is the same in a `<style>` tag. Both are `null` when there's nothing to
		 * add to the base styles, as for the default theme with the default contrast.
		 */
		children: Snippet<
			[theme_state: ThemeState, style: string | null, theme_style_html: string | null]
		>;
	} = $props();

	// In dev mode only, warn about misuse of the singleton `ThemeRoot`.
	if (DEV) {
		onMount(() => {
			if (mounted) {
				console.warn('more than one ThemeRoot was mounted'); // eslint-disable-line no-console
			}
			mounted = true;
			return () => {
				mounted = false;
			};
		});
	}

	// The app's own stanced themes fail loudly at construction without a resolver -
	// they'd render without their mirror, the wrong appearance in one color scheme.
	// The props are read once, like `theme_state`'s default.
	untrack(() => {
		if (!resolve_theme) {
			for (const [theme, prop] of [
				...themes.map((t) => [t, 'themes'] as const),
				...(theme_fallback ? [[theme_fallback, 'theme_fallback'] as const] : [])
			]) {
				const stance = to_theme_stance(theme.scheme);
				if (stance !== null) {
					throw Error(
						`ThemeRoot: the theme "${theme.name}" in \`${prop}\` has the "${stance}" scheme stance` +
							' and no `resolve_theme` is injected - pass `resolve_theme={resolve_theme_stance}`' +
							' from `@fuzdev/fuz_css/theme_stance.ts`'
					);
				}
			}
		}
	});

	theme_state_context.set(() => theme_state);

	const compose_contrast = (theme: Theme, modifier: Theme | null): Theme =>
		modifier ? compose_themes(theme, modifier) : theme;

	let logged_unresolved = false;

	const style = $derived.by(() => {
		const { theme, contrast } = theme_state;
		const modifier = contrast === 'default' ? null : contrast_modifier_themes[contrast];
		// the bundled CSS already renders the registry's default theme, compared by
		// reference because a custom theme may share its name
		if (theme === default_themes[0] && !modifier) return null;
		if (resolve_theme) {
			// the resolver takes the picked theme, whose stance the composition keeps,
			// and the composed theme renders with the picked theme's mirror
			const resolved = resolve_theme(theme);
			return (
				render_theme_style({ ...resolved, theme: compose_contrast(resolved.theme, modifier) }) ||
				null
			);
		}
		// a stanced theme the app didn't ship, like a custom one restored from
		// storage, renders without its mirror rather than throwing on saved data
		if (!logged_unresolved && to_theme_stance(theme.scheme) !== null) {
			logged_unresolved = true;
			// eslint-disable-next-line no-console -- a lost mirror is a bug the app should see
			console.error(
				`ThemeRoot: the theme "${theme.name}" has a scheme stance and no \`resolve_theme\`` +
					' is injected, so it renders without its stance mirror'
			);
		}
		return render_theme_style(compose_contrast(theme, modifier)) || null;
	});
	const theme_style_html = $derived(style ? `<style>${style}</style>` : null);

	// syncs on mount too, so an app without the inline no-flash script still
	// renders the state's scheme rather than the OS preference
	$effect(() => {
		sync_color_scheme(theme_state.color_scheme);
	});
	// saves only on change, so mounting writes nothing to storage
	effect_with_count((count) => {
		const v = theme_state.color_scheme;
		if (count === 1) return;
		save_color_scheme(v); // helper may change, so is separate from `sync_color_scheme`
	});
	effect_with_count((count) => {
		const v = theme_state.contrast;
		if (count === 1) return;
		save_contrast(v);
	});
	effect_with_count((count) => {
		const v = theme_state.theme;
		if (count === 1) return;
		// a new `themes` array alone doesn't re-save an unchanged theme
		save_theme(
			v,
			untrack(() => themes)
		);
	});

	// TODO @many @html making me nervous
</script>

<!-- eslint-disable svelte/no-at-html-tags -->
<svelte:head>
	{#if theme_style_html}{@html theme_style_html}{/if}
</svelte:head>

{@render children(theme_state, style, theme_style_html)}
