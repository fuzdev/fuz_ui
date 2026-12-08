<script lang="ts">
	import { FUZ_UI_TEXTS_EN, fuz_ui_texts_context, type FuzUiTexts } from '#lib/fuz_ui_texts.ts';
	import CopyToClipboard from '#lib/CopyToClipboard.svelte';
	import ColorSchemeInput from '#lib/ColorSchemeInput.svelte';
	import HueInput from '#lib/HueInput.svelte';

	// a pseudo-locale: every English text wrapped, so each one that renders shows,
	// without a partial texts object
	const TEXTS_PSEUDO = Object.fromEntries(
		Object.entries(FUZ_UI_TEXTS_EN).map(([key, text]) => [
			key,
			(params?: never) => `⟦${(text as (params?: never) => string)(params)}⟧`
		])
	) as unknown as FuzUiTexts;

	let pseudo = $state.raw(false);
	let hue = $state.raw(180);

	fuz_ui_texts_context.set(() => (pseudo ? TEXTS_PSEUDO : FUZ_UI_TEXTS_EN));
</script>

<div class="panel p_md">
	<label class="row">
		<input type="checkbox" bind:checked={pseudo} />
		pseudo-locale
	</label>
	<div class="row gap_md">
		<CopyToClipboard text="copied from the texts demo" />
		<ColorSchemeInput />
	</div>
	<HueInput bind:value={hue} />
	<p class="font_size_sm text_50">
		Hover the buttons for their titles; the hue's name and the color schemes' names and titles
		follow the switch too.
	</p>
</div>
