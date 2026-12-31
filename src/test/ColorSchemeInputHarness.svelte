<script lang="ts">
	// Test harness: renders an input that edits a field of the theme state, `ColorSchemeInput` or
	// `ContrastInput`. It provides the theme state the input defaults to, when given one, and binds
	// `value` to that field of an `owner`, when given one.
	import type { Component } from 'svelte';

	import { theme_state_context, type ThemeState } from '#lib/theme_state.svelte.ts';

	const {
		Input,
		field,
		theme_state: initial_theme_state,
		owner,
		value,
		onselect
	}: {
		Input: Component<any, any, any>;
		field: string;
		theme_state?: ThemeState;
		owner?: Record<string, unknown>;
		value?: unknown;
		onselect?: (value: unknown) => void;
	} = $props();

	// svelte-ignore state_referenced_locally
	let theme_state = $state.raw(initial_theme_state);
	// svelte-ignore state_referenced_locally
	if (theme_state) theme_state_context.set(() => theme_state!);

	export const set_theme_state = (value: ThemeState): void => {
		theme_state = value;
	};
</script>

{#if owner}
	<Input {onselect} bind:value={() => owner[field], (v: unknown) => (owner[field] = v)} />
{:else}
	<Input {value} {onselect} />
{/if}
