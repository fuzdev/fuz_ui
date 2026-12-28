<script lang="ts">
	// Test harness: `ColorSchemeInput`, `ContrastInput`, and `ThemeInput` with the same props,
	// over a theme state.
	import ColorSchemeInput from '#lib/ColorSchemeInput.svelte';
	import ContrastInput from '#lib/ContrastInput.svelte';
	import ThemeInput from '#lib/ThemeInput.svelte';
	import { theme_state_context, ThemeState } from '#lib/theme_state.svelte.ts';

	const props: { label?: string; 'aria-labelledby'?: string } = $props();

	const theme_state = new ThemeState();
	theme_state_context.set(() => theme_state);
</script>

<ColorSchemeInput {...props} />
<ContrastInput {...props} />
<ThemeInput {...props} />
