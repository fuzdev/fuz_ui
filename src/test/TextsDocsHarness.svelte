<!--
@component

Test harness: sets `fuz_ui_texts_context` to the given texts, and the docs
contexts `ApiModulesList`'s section needs, around `ApiModulesList` (an empty
search, so its header and empty state show), `DocsSearch` unfiltered and
filtered both ways, and the components with fallback text of their own
(`PasteFromClipboard`, `Redirect`, `ColumnLayout`), for `fuz_ui_texts`
server-render tests.
-->
<script lang="ts">
	import ApiModulesList from '#lib/ApiModulesList.svelte';
	import ColumnLayout from '#lib/ColumnLayout.svelte';
	import DocsSearch from '#lib/DocsSearch.svelte';
	import PasteFromClipboard from '#lib/PasteFromClipboard.svelte';
	import Redirect from '#lib/Redirect.svelte';
	import { DocsLinks, docs_links_context } from '#lib/docs_helpers.svelte.ts';
	import { fuz_ui_texts_context, type FuzUiTexts } from '#lib/fuz_ui_texts.ts';

	const { texts }: { texts: FuzUiTexts } = $props();

	// svelte-ignore state_referenced_locally
	fuz_ui_texts_context.set(() => texts);
	docs_links_context.set(new DocsLinks());
</script>

<ApiModulesList modules={[]} search_query="x" />
<div class="search-total">
	<DocsSearch module_count={1} declaration_count={3} search_query="" />
</div>
<div class="search-both">
	<DocsSearch
		module_count={4}
		declaration_count={9}
		filtered_module_count={1}
		filtered_declaration_count={2}
		search_query="x"
	/>
</div>
<div class="search-modules">
	<DocsSearch module_count={4} filtered_module_count={2} search_query="x" />
</div>
<PasteFromClipboard onclipboardtext={() => {}} />
<div class="redirect">
	<Redirect host="https://fuz.test" path="/x" auto={false} />
</div>
<ColumnLayout>
	{#snippet aside()}aside{/snippet}
	content
</ColumnLayout>
