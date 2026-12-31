<script lang="ts">
	// Test harness: provides the theme state `ThemeInput` defaults to, when given one, and binds
	// `value` to the field of an `owner`, when given one.
	import type { Theme } from '@fuzdev/fuz_css/variable.ts';

	import ThemeInput from '#lib/ThemeInput.svelte';
	import { theme_state_context, type ThemeState } from '#lib/theme_state.svelte.ts';

	const {
		theme_state,
		owner,
		...rest
	}: {
		theme_state?: ThemeState;
		owner?: { theme: Theme };
		value?: Theme;
		enable_editing?: boolean;
		onselect?: (theme: Theme) => void;
		onedit?: (theme: Theme) => void;
	} = $props();

	// svelte-ignore state_referenced_locally
	if (theme_state) theme_state_context.set(() => theme_state);
</script>

{#if owner}
	<ThemeInput {...rest} bind:value={() => owner.theme, (v) => (owner.theme = v)} />
{:else}
	<ThemeInput {...rest} />
{/if}
