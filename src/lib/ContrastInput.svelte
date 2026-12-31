<!--
@component

A `RadioGroup` of the contrasts: the theme's own, and high. Without a `value` it changes the site's
contrast.
-->
<script lang="ts">
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import { create_theme_input_value, VALUE_FROM_THEME_STATE } from './theme_input_helpers.ts';
	import { contrast_preferences, type ContrastPreference } from './theme_state.svelte.ts';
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
		 * The selected contrast; bindable. Without it, the input edits the `ThemeState` in
		 * `theme_state_context`, which `ThemeRoot` sets. Binding an `undefined` value throws in the browser, but an
		 * unbound one, or one that's `undefined` later, counts as absent, so a pick changes the
		 * site's contrast. An owner that may refuse a pick binds a getter and a setter.
		 */
		value?: ContrastPreference;
		/**
		 * Called after a pick by click or key, even one the owner refuses, but not for the contrast that's
		 * already selected.
		 */
		onselect?: (contrast: ContrastPreference) => void;
		/** The group's accessible name in place of the texts' `contrast`. */
		label?: string;
	} = $props();

	const selected = create_theme_input_value(
		'ContrastInput',
		'contrast',
		() => value,
		(v) => (value = v)
	);
</script>

<RadioGroup
	{...rest}
	options={contrast_preferences}
	bind:value={selected.current}
	label={label ?? texts.contrast()}
	option_label={(contrast) => texts[`contrast_${contrast}` as const]()}
/>
