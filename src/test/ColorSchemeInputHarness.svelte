<script lang="ts">
	// Test harness: provides the theme state `ColorSchemeInput` defaults to, and
	// optionally its own `value`.
	import type { ColorSchemePreference } from '@fuzdev/fuz_css/theme.ts';

	import ColorSchemeInput from '#lib/ColorSchemeInput.svelte';
	import { theme_state_context, type ThemeState } from '#lib/theme_state.svelte.ts';

	const {
		theme_state,
		...rest
	}: {
		theme_state: ThemeState;
		value?: { color_scheme: ColorSchemePreference };
		onselect?: (color_scheme: ColorSchemePreference) => void;
	} = $props();

	theme_state_context.set(() => theme_state);
</script>

<ColorSchemeInput {...rest} />
