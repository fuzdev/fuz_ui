<script lang="ts">
	// Test harness: binds `value` to the theme of an `owner`, with `themes` that can change and no theme
	// state in context.
	import type { Theme } from '@fuzdev/fuz_css/variable.ts';

	import ThemeInput from '#lib/ThemeInput.svelte';

	const {
		owner,
		initial_themes
	}: {
		owner: { theme: Theme };
		initial_themes: Array<Theme>;
	} = $props();

	// svelte-ignore state_referenced_locally
	let themes = $state.raw(initial_themes);

	export const set_themes = (value: Array<Theme>): void => {
		themes = value;
	};
</script>

<ThemeInput bind:value={() => owner.theme, (v) => (owner.theme = v)} {themes} />
