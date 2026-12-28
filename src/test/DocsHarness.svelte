<!--
@component

Test harness: sets the contexts `Docs` requires (`site_context`,
`library_context`) and `texts` around it, optionally inside an outer `AppShell` for
the nested mode.
-->
<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import AppShell from '#lib/AppShell.svelte';
	import Docs from '#lib/Docs.svelte';
	import { FUZ_UI_TEXTS_EN, fuz_ui_texts_context, type FuzUiTexts } from '#lib/fuz_ui_texts.ts';
	import { library_context, type Library } from '#lib/library.svelte.ts';
	import { SiteState, site_context } from '#lib/site.svelte.ts';
	import { create_test_library } from './library_test_helpers.ts';

	const {
		nested = false,
		library = create_test_library(),
		texts = FUZ_UI_TEXTS_EN,
		...rest
	}: ComponentProps<typeof Docs> & {
		nested?: boolean;
		library?: Library;
		texts?: FuzUiTexts;
	} = $props();

	site_context.set(new SiteState());
	library_context.set(() => library);
	fuz_ui_texts_context.set(() => texts);
</script>

{#if nested}
	<AppShell class="outer-shell">
		{#snippet sidebar()}
			<nav aria-label="site"></nav>
		{/snippet}
		<Docs {...rest} />
	</AppShell>
{:else}
	<Docs {...rest} />
{/if}
