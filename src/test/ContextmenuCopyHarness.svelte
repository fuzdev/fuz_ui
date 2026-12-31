<!--
@component

Test harness: a `ContextmenuRoot` under `texts`, around a `p` whose menu has a
`ContextmenuCopyEntry` with `copy_props`. `root_props` go to the root, and `custom` replaces its
`copy_entry` with one that shows the props it's given.
-->
<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import Contextmenu from '#lib/Contextmenu.svelte';
	import ContextmenuCopyEntry from '#lib/ContextmenuCopyEntry.svelte';
	import ContextmenuRoot from '#lib/ContextmenuRoot.svelte';
	import { FUZ_UI_TEXTS_EN, fuz_ui_texts_context, type FuzUiTexts } from '#lib/fuz_ui_texts.ts';

	const {
		copy_props,
		root_props,
		custom = false,
		texts = FUZ_UI_TEXTS_EN
	}: {
		copy_props: ComponentProps<typeof ContextmenuCopyEntry>;
		root_props?: Partial<ComponentProps<typeof ContextmenuRoot>>;
		custom?: boolean;
		texts?: FuzUiTexts;
	} = $props();

	fuz_ui_texts_context.set(() => texts);
</script>

{#snippet custom_copy(props: ComponentProps<typeof ContextmenuCopyEntry>)}
	<li class="custom-copy">{JSON.stringify(props)}</li>
{/snippet}

<ContextmenuRoot {...root_props} {...custom ? { copy_entry: custom_copy } : {}}>
	<Contextmenu>
		{#snippet entries()}
			<ContextmenuCopyEntry {...copy_props} />
		{/snippet}
		<p>target</p>
	</Contextmenu>
</ContextmenuRoot>
