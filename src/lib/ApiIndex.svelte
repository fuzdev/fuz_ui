<!--
@component

The API docs index: a search over the library's modules and declarations, with the full docs
of each declaration. Render it inside `Docs`.
-->
<script lang="ts">
	import { set_library_context_with_fallback, type Library } from './library.svelte.ts';
	import { tome_get_by_slug, type Tome } from './tome.ts';
	import TomeContent from './TomeContent.svelte';
	import TomeLink from './TomeLink.svelte';
	import DocsSearch from './DocsSearch.svelte';
	import ApiModulesList from './ApiModulesList.svelte';
	import ApiDeclarationList from './ApiDeclarationList.svelte';
	import { ApiSearchState } from './api_search.svelte.ts';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';
	import SplitText from './SplitText.svelte';

	const {
		library: library_prop,
		tome = tome_get_by_slug('api'),
		minimal = false
	}: {
		/**
		 * The library to render. Defaults to the one in `library_context`, and throws if there's
		 * neither.
		 */
		library?: Library;
		/**
		 * The tome the page renders as. Defaults to the one with the slug `api`, and throws if
		 * there isn't one.
		 */
		tome?: Tome;
		/**
		 * Renders only the tome's header and a link to its page, for a page that lists the API
		 * among other tomes, and leaves the page's title alone.
		 */
		minimal?: boolean;
	} = $props();

	const get_library = set_library_context_with_fallback(() => library_prop, 'ApiIndex');
	const library = $derived(get_library());

	const search = $derived(new ApiSearchState(library));

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());
</script>

<svelte:head>
	{#if !minimal}
		<title>{texts.api_docs_title({ package_name: library.pkg_json.name })}</title>
	{/if}
</svelte:head>

<TomeContent {tome}>
	{#if minimal}
		<section>
			<p>
				<SplitText text={texts.api_browse_full} slots={['tome']}>
					<TomeLink slug={tome.slug} />
				</SplitText>
			</p>
		</section>
	{:else}
		<section>
			<p>{library.pkg_json.description}</p>

			{#if search.modules.length + search.declarations.length > 1}
				<DocsSearch
					module_count={search.modules.length}
					declaration_count={search.declarations.length}
					filtered_module_count={search.query.trim() ? search.modules_filtered.length : undefined}
					filtered_declaration_count={search.query.trim()
						? search.declarations_filtered.length
						: undefined}
					bind:search_query={search.query}
				/>
			{/if}
		</section>

		<ApiModulesList modules={search.modules_filtered} search_query={search.query} />

		<ApiDeclarationList declarations={search.declarations_filtered} search_query={search.query} />
	{/if}
</TomeContent>
