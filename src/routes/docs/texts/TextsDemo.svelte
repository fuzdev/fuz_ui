<script lang="ts">
	import { create_texts, TEXT_CONTEXT_EN, type TextContext } from '@fuzdev/fuz_util/texts.ts';

	import { FUZ_UI_TEXT_SET, fuz_ui_texts_context } from '#lib/fuz_ui_texts.ts';
	import CopyToClipboard from '#lib/CopyToClipboard.svelte';
	import ColorSchemeInput from '#lib/ColorSchemeInput.svelte';
	import HueInput from '#lib/HueInput.svelte';

	// a pseudo-locale: every English wording wrapped, so each text that renders shows
	const PSEUDO: TextContext = { ...TEXT_CONTEXT_EN, transform: (text) => `⟦${text}⟧` };

	let pseudo = $state.raw(false);
	let hue = $state.raw(180);

	const texts = create_texts(FUZ_UI_TEXT_SET, () => (pseudo ? PSEUDO : TEXT_CONTEXT_EN));
	fuz_ui_texts_context.set(() => texts);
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
