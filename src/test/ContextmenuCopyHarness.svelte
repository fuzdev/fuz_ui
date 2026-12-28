<!--
@component

Test harness: a `ContextmenuRoot` under `texts`, around a `p` whose menu has a
`ContextmenuCopyEntry` with `copy_props`.
-->
<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import Contextmenu from '#lib/Contextmenu.svelte';
	import ContextmenuCopyEntry from '#lib/ContextmenuCopyEntry.svelte';
	import ContextmenuRoot from '#lib/ContextmenuRoot.svelte';
	import { FUZ_UI_TEXTS_EN, fuz_ui_texts_context, type FuzUiTexts } from '#lib/fuz_ui_texts.ts';

	const {
		copy_props,
		texts = FUZ_UI_TEXTS_EN
	}: {
		copy_props: ComponentProps<typeof ContextmenuCopyEntry>;
		texts?: FuzUiTexts;
	} = $props();

	fuz_ui_texts_context.set(() => texts);
</script>

<ContextmenuRoot>
	<Contextmenu>
		{#snippet entries()}
			<ContextmenuCopyEntry {...copy_props} />
		{/snippet}
		<p>target</p>
	</Contextmenu>
</ContextmenuRoot>
