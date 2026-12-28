<script lang="ts">
	// Test harness: provides the theme state `ThemeInput` defaults to, and
	// optionally its own `value`.
	import type { Theme } from '@fuzdev/fuz_css/variable.ts';

	import ThemeInput from '#lib/ThemeInput.svelte';
	import { theme_state_context, type ThemeState } from '#lib/theme_state.svelte.ts';

	const {
		theme_state,
		...rest
	}: {
		theme_state: ThemeState;
		value?: { theme: Theme };
		enable_editing?: boolean;
		onselect?: (theme: Theme) => void;
		onedit?: (theme: Theme) => void;
	} = $props();

	theme_state_context.set(() => theme_state);
</script>

<ThemeInput {...rest} />
