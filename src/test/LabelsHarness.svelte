<script lang="ts">
	// Test harness: sets `fuz_ui_labels_context` from a switchable locale and
	// renders the components that read it, plus a `ContextmenuRoot` when given
	// a `contextmenu`, for `fuz_ui_labels` tests.
	import ContextmenuRoot from '#lib/ContextmenuRoot.svelte';
	import type { ContextmenuState } from '#lib/contextmenu_state.svelte.ts';
	import CopyToClipboard from '#lib/CopyToClipboard.svelte';
	import Hashlink from '#lib/Hashlink.svelte';
	import HueInput from '#lib/HueInput.svelte';
	import RadioMenu from '#lib/RadioMenu.svelte';
	import { fuz_ui_labels_context, type FuzUiLabels } from '#lib/fuz_ui_labels.ts';

	const {
		labels_by_locale,
		contextmenu
	}: { labels_by_locale: Record<'en' | 'xx', FuzUiLabels>; contextmenu?: ContextmenuState } =
		$props();

	// the app's locale state, switched by the button below
	let locale: 'en' | 'xx' = $state.raw('en');
	fuz_ui_labels_context.set(() => labels_by_locale[locale]);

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
<RadioMenu
	options={['a', 'b']}
	bind:value={picked}
	label={(option) => (locale === 'en' ? option : `xx-${option}`)}
/>
{#if contextmenu}
	<ContextmenuRoot {contextmenu}>{''}</ContextmenuRoot>
{/if}
