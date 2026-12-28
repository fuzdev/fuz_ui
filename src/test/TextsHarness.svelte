<script lang="ts">
	// Test harness: sets `fuz_ui_texts_context` from a switchable locale and
	// renders the components that read it, plus a `ContextmenuRoot` when given
	// a `contextmenu`, for `fuz_ui_texts` tests.
	import ContextmenuRoot from '#lib/ContextmenuRoot.svelte';
	import type { ContextmenuState } from '#lib/contextmenu_state.svelte.ts';
	import CopyToClipboard from '#lib/CopyToClipboard.svelte';
	import Hashlink from '#lib/Hashlink.svelte';
	import HueInput from '#lib/HueInput.svelte';
	import RadioGroup from '#lib/RadioGroup.svelte';
	import { fuz_ui_texts_context, type FuzUiTexts } from '#lib/fuz_ui_texts.ts';

	const {
		texts_by_locale,
		contextmenu
	}: { texts_by_locale: Record<'en' | 'xx', FuzUiTexts>; contextmenu?: ContextmenuState } =
		$props();

	// the app's locale state, switched by the button below
	let locale: 'en' | 'xx' = $state.raw('en');
	fuz_ui_texts_context.set(() => texts_by_locale[locale]);

	let picked = $state.raw('a');
</script>

<button
	type="button"
	class="switch-locale"
	onclick={() => (locale = locale === 'en' ? 'xx' : 'en')}
>
	switch
</button>
<CopyToClipboard text="copied" />
<Hashlink fragment="section" />
<HueInput />
<!-- option labels translated too, as an app's would be -->
<RadioGroup
	options={['a', 'b']}
	bind:value={picked}
	label="options"
	option_label={(option) => (locale === 'en' ? option : `xx-${option}`)}
/>
{#if contextmenu}
	<ContextmenuRoot {contextmenu}>{''}</ContextmenuRoot>
{/if}
