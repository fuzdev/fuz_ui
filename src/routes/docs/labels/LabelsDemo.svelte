<script lang="ts">
	import { FUZ_UI_LABELS_EN, fuz_ui_labels_context, type FuzUiLabels } from '#lib/fuz_ui_labels.ts';
	import CopyToClipboard from '#lib/CopyToClipboard.svelte';
	import ColorSchemeInput from '#lib/ColorSchemeInput.svelte';
	import HueInput from '#lib/HueInput.svelte';

	// a pseudo-locale: every English label wrapped, so each one that renders shows,
	// without a partial labels object
	const LABELS_PSEUDO = Object.fromEntries(
		Object.entries(FUZ_UI_LABELS_EN).map(([key, label]) => [
			key,
			(params?: never) => `⟦${(label as (params?: never) => string)(params)}⟧`
		])
	) as unknown as FuzUiLabels;

	let pseudo = $state.raw(false);
	let hue = $state.raw(180);

	fuz_ui_labels_context.set(() => (pseudo ? LABELS_PSEUDO : FUZ_UI_LABELS_EN));
</script>

<div class="panel p_md">
	<label class="row">
		<input type="checkbox" bind:checked={pseudo} />
		pseudo-locale
	</label>
	<div class="row gap_md">
		<CopyToClipboard text="copied from the labels demo" />
		<ColorSchemeInput />
	</div>
	<HueInput bind:value={hue} />
	<p class="font_size_sm text_50">
		Hover the buttons for their titles; the hue's name and the color schemes' names and titles
		follow the switch too.
	</p>
</div>
