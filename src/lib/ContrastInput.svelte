<script lang="ts">
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import {
		contrast_preferences,
		theme_state_context,
		type ContrastPreference
	} from './theme_state.svelte.ts';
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
		 * The object whose `contrast` is read and set. Defaults to the `ThemeState` in
		 * `theme_state_context`, which has to be set even when this is given (`ThemeRoot` sets it).
		 */
		value?: { contrast: ContrastPreference };
		/** Called after a pick by click or key, a click on the selected contrast included. */
		onselect?: (contrast: ContrastPreference) => void;
		/** The group's accessible name in place of the texts' `contrast`. */
		label?: string;
	} = $props();
</script>

<RadioGroup
	{...rest}
	options={contrast_preferences}
	bind:value={value.contrast}
	label={label ?? texts.contrast()}
	option_label={(contrast) => texts[`contrast_${contrast}` as const]()}
/>
