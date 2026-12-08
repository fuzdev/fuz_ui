<script lang="ts">
	import { color_schemes, type ColorSchemePreference } from '@fuzdev/fuz_css/theme.ts';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import { theme_state_context } from './theme_state.svelte.ts';
	import { fuz_ui_labels_context } from './fuz_ui_labels.ts';
	import RadioMenu from './RadioMenu.svelte';

	const get_theme_state = theme_state_context.get();
	const get_labels = fuz_ui_labels_context.get();
	const labels = $derived(get_labels());

	const {
		value = get_theme_state(),
		...rest
	}: OmitStrict<SvelteHTMLElements['menu'], 'title' | 'children' | 'onselect'> & {
		value?: { color_scheme: ColorSchemePreference };
	} = $props();
</script>

<RadioMenu
	{...rest}
	options={color_schemes}
	bind:value={value.color_scheme}
	label={(color_scheme) => labels[`color_scheme_${color_scheme}` as const]()}
	title={(color_scheme, selected) => {
		const scheme = labels[`color_scheme_${color_scheme}` as const]();
		return selected
			? labels.color_scheme_is_selected({ scheme })
			: labels.select_color_scheme({ scheme });
	}}
/>
