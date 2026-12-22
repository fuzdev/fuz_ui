<script lang="ts">
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import {
		contrast_preferences,
		theme_state_context,
		type ContrastPreference
	} from './theme_state.svelte.ts';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';
	import RadioMenu from './RadioMenu.svelte';

	const get_theme_state = theme_state_context.get();
	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const {
		value = get_theme_state(),
		...rest
	}: OmitStrict<SvelteHTMLElements['menu'], 'title' | 'children' | 'onselect'> & {
		/** The object whose `contrast` is read and set, `theme_state` by default. */
		value?: { contrast: ContrastPreference };
		/** Called after a click on a contrast, the selected one included. */
		onselect?: (contrast: ContrastPreference) => void;
	} = $props();
</script>

<RadioMenu
	{...rest}
	options={contrast_preferences}
	bind:value={value.contrast}
	label={(contrast) => texts[`contrast_${contrast}` as const]()}
	title={(contrast, selected) => {
		const name = texts[`contrast_${contrast}` as const]();
		return selected
			? texts.contrast_is_selected({ contrast: name })
			: texts.select_contrast({ contrast: name });
	}}
/>
