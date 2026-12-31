<!--
@component

A `RadioGroup` of the color schemes: light, dark, and auto, which follows the OS. Without a `value`
it changes the site's color scheme.
-->
<script lang="ts">
	import { color_scheme_preferences, type ColorSchemePreference } from '@fuzdev/fuz_css/theme.ts';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import { create_theme_input_value, VALUE_FROM_THEME_STATE } from './theme_input_helpers.ts';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';
	import RadioGroup from './RadioGroup.svelte';

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	let {
		value = $bindable(VALUE_FROM_THEME_STATE),
		label,
		...rest
	}: OmitStrict<SvelteHTMLElements['div'], 'children' | 'onselect' | 'role' | 'aria-label'> & {
		/**
		 * The selected color scheme; bindable. Without it, the input edits the `ThemeState` in
		 * `theme_state_context`, which `ThemeRoot` sets. Binding an `undefined` value throws in the browser, but an
		 * unbound one, or one that's `undefined` later, counts as absent, so a pick changes the
		 * site's color scheme. An owner that may refuse a pick binds a getter and a setter.
		 */
		value?: ColorSchemePreference;
		/**
		 * Called after a pick by click or key, even one the owner refuses, but not for the color scheme that's
		 * already selected.
		 */
		onselect?: (color_scheme: ColorSchemePreference) => void;
		/** The group's accessible name in place of the texts' `color_scheme`. */
		label?: string;
	} = $props();

	const selected = create_theme_input_value(
		'ColorSchemeInput',
		'color_scheme',
		() => value,
		(v) => (value = v)
	);
</script>

<RadioGroup
	{...rest}
	options={color_scheme_preferences}
	bind:value={selected.current}
	label={label ?? texts.color_scheme()}
	option_label={(color_scheme) => texts[`color_scheme_${color_scheme}` as const]()}
/>
