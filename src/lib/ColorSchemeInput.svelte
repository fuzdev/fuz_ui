<script lang="ts">
	import { color_scheme_preferences, type ColorSchemePreference } from '@fuzdev/fuz_css/theme.ts';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import { theme_state_context } from './theme_state.svelte.ts';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';
	import RadioGroup from './RadioGroup.svelte';

	const get_theme_state = theme_state_context.get();
	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const {
		value = get_theme_state(),
		label,
		...rest
	}: OmitStrict<
		SvelteHTMLElements['div'],
		'title' | 'children' | 'onselect' | 'role' | 'aria-label'
	> & {
		/**
		 * The object whose `color_scheme` is read and set. Defaults to the `ThemeState` in
		 * `theme_state_context`, which has to be set even when this is given (`ThemeRoot` sets it).
		 */
		value?: { color_scheme: ColorSchemePreference };
		/** Called after a pick by click or key, a click on the selected color scheme included. */
		onselect?: (color_scheme: ColorSchemePreference) => void;
		/** The group's accessible name in place of the texts' `color_scheme`. */
		label?: string;
	} = $props();
</script>

<RadioGroup
	{...rest}
	options={color_scheme_preferences}
	bind:value={value.color_scheme}
	label={label ?? texts.color_scheme()}
	option_label={(color_scheme) => texts[`color_scheme_${color_scheme}` as const]()}
/>
