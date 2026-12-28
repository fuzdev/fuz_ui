<script lang="ts">
	// Test harness: an owner that makes `ThemeInput`'s `value` in its markup, and picks only the
	// themes it `accepts`.
	import type { Theme } from '@fuzdev/fuz_css/variable.ts';

	import ThemeInput from '#lib/ThemeInput.svelte';
	import { theme_state_context, ThemeState } from '#lib/theme_state.svelte.ts';

	const {
		initial_theme,
		initial_themes,
		accepts
	}: {
		initial_theme: Theme;
		initial_themes: Array<Theme>;
		accepts: (theme: Theme) => boolean;
	} = $props();

	// svelte-ignore state_referenced_locally
	let picked = $state.raw(initial_theme);
	// svelte-ignore state_referenced_locally
	let themes = $state.raw(initial_themes);

	export const set_themes = (value: Array<Theme>): void => {
		themes = value;
	};

	const theme_state = new ThemeState();
	theme_state_context.set(() => theme_state);
</script>

<ThemeInput
	value={{ theme: picked }}
	{themes}
	onselect={(theme) => {
		if (accepts(theme)) picked = theme;
	}}
/>
