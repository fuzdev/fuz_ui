<!--
@component

The API docs of one module, or a list of the modules in a directory. Shows a not-found
message for any other path. Render it inside `Docs`.
-->
<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';
	import Mdz from '@fuzdev/mdz/Mdz.svelte';
	import { mdz_from_tsdoc } from '@fuzdev/mdz/tsdoc_mdz.ts';
	import {
		mdz_code_context,
		mdz_codeblock_context,
		mdz_set_context_with_fallback
	} from '@fuzdev/mdz/mdz_contexts.ts';

	import { set_library_context_with_fallback, type Library } from './library.svelte.ts';
	import type { Module } from './module.svelte.ts';
	import { tome_get_by_slug, type Tome } from './tome.ts';
	import TomeContent from './TomeContent.svelte';
	import TomeSection from './TomeSection.svelte';
	import TomeSectionHeader from './TomeSectionHeader.svelte';
	import DocsSearch from './DocsSearch.svelte';
	import ModuleLink from './ModuleLink.svelte';
	import DocsLink from './DocsLink.svelte';
	import DeclarationLink from './DeclarationLink.svelte';
	import ApiDeclarationList from './ApiDeclarationList.svelte';
	import { DeclarationSearchState } from './api_search.svelte.ts';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';
	import SplitText from './SplitText.svelte';

	const {
		module_path: module_path_param,
		library: library_prop,
		tome = tome_get_by_slug('api')
	}: {
		/**
		 * A module's path relative to `src/lib`, e.g. `Button.svelte`, or a directory's, to
		 * list the modules in it. An array is joined with `/`.
		 */
		module_path: string | Array<string>;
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
	} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const get_library = set_library_context_with_fallback(() => library_prop, 'ApiModule');
	const library = $derived(get_library());

	// render mdz inline `code` as API-linking `DocsLink` and fenced blocks as syntax-highlighted
	// `Code`, matching the rest of the docs — the injection mdz core leaves open
	mdz_set_context_with_fallback(mdz_code_context, () => DocsLink);
	mdz_set_context_with_fallback(mdz_codeblock_context, () => Code);

	// normalize module_path to string (could be array from [...module_path] route param)
	const module_path = $derived(
		Array.isArray(module_path_param) ? module_path_param.join('/') : module_path_param
	);

	// find the module using the lookup helper
	const module = $derived(library.module_by_path.get(module_path));

	// check if this is a directory prefix containing child modules
	const directory_modules = $derived(module ? null : library.lookup_directory_modules(module_path));

	// fallback for 404
	const module_name = $derived(
		module?.path || (directory_modules ? module_path : texts.api_missing_module())
	);

	const page_title = $derived(
		texts.api_module_title({ module: module_name, package_name: library.pkg_json.name })
	);

	const search = $derived(new DeclarationSearchState(module?.declarations ?? []));

	// GitHub source URL for the module
	const source_url = $derived(module?.url_github);
</script>

<!-- Marker chips from the module comment, shared by the module page and directory listings. -->
{#snippet doc_chips(m: Module)}
	{#if m.is_deprecated || m.is_internal}
		<p class="row_wrap gap_md">
			{#if m.is_deprecated}
				<span class="chip">⚠️ {texts.api_deprecated()}</span>
			{/if}
			{#if m.is_internal}
				<span class="chip">{texts.api_internal()}</span>
			{/if}
		</p>
	{/if}
{/snippet}

<svelte:head>
	<title>{page_title}</title>
</svelte:head>

<TomeContent {tome}>
	{#snippet header()}
		<h1 class="mt_xl4">{module_name}</h1>
	{/snippet}

	{#if !module}
		<!-- no module, maybe a dir? -->
		{#if !directory_modules}
			<section>
				<p>{texts.api_module_not_found({ path: module_path })}</p>
			</section>
		{:else}
			<section>
				<p>{texts.api_module_count({ count: directory_modules.length })}</p>
				<ul class="unstyled">
					{#each directory_modules as child_module (child_module.path)}
						<li>
							<h3><ModuleLink module_path={child_module.path} /></h3>
							{@render doc_chips(child_module)}
							{#if child_module.module_comment}
								<Mdz content={child_module.module_comment} />
							{/if}
						</li>
					{/each}
				</ul>
			</section>
		{/if}
	{:else}
		<!-- module comment: laid out like a top-level declaration's doc fields in `DeclarationDetail` (chips, then messages, since, examples, see also) -->
		{#if module.has_module_doc}
			<section>
				{@render doc_chips(module)}
				{#if module.deprecated_message}
					<p>{module.deprecated_message}</p>
				{/if}
				{#if module.internal_message}
					<p>{module.internal_message}</p>
				{/if}
				{#if module.module_comment}
					<Mdz content={module.module_comment} />
				{/if}
				{#if module.since}
					<p><strong>{texts.api_since()}</strong> {module.since}</p>
				{/if}
				{#each module.examples as example (example)}
					<Mdz content={example} />
				{/each}
				{#if module.see_also.length}
					<p><strong>{texts.api_see_also()}</strong></p>
					<ul>
						{#each module.see_also as ref (ref)}
							<li><Mdz content={mdz_from_tsdoc(ref)} /></li>
						{/each}
					</ul>
				{/if}
			</section>
		{/if}
		{#if source_url}
			<section>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a href={source_url} class="chip" target="_blank" rel="noopener">
					{texts.api_view_source()}
				</a>
			</section>
		{/if}
		<!-- Declarations section -->
		{#if module.has_declarations}
			<TomeSection>
				<TomeSectionHeader text={texts.api_declarations()} fragment="Declarations" />

				{#if search.declarations.length > 1}
					<section>
						<DocsSearch
							placeholder={texts.api_search_module_placeholder()}
							declaration_count={search.declarations.length}
							filtered_declaration_count={search.query.trim() ? search.filtered.length : undefined}
							bind:search_query={search.query}
						/>
					</section>
				{/if}

				<ApiDeclarationList declarations={search.filtered} search_query={search.query} />
			</TomeSection>
		{/if}

		<!-- Re-exports section -->
		{#if module.has_any_re_exports}
			<TomeSection>
				<TomeSectionHeader text={texts.api_re_exports()} fragment="Re-exports" />
				<ul class="unstyled">
					{#each module.star_exports as star_path (star_path)}
						<li class="mb_lg">
							<p class="mb_sm">
								<SplitText text={texts.api_everything_from} slots={['module']}>
									{#snippet children()}<ModuleLink module_path={star_path} />{/snippet}
								</SplitText>
							</p>
						</li>
					{/each}
					{#each module.external_star_exports as specifier (specifier)}
						<li class="mb_lg">
							<p class="mb_sm">
								<SplitText text={texts.api_everything_from} slots={['module']}>
									{#snippet children()}<code>{specifier}</code>{/snippet}
								</SplitText>
							</p>
						</li>
					{/each}
					{#each module.re_exports_by_module as [from_path, entries] (from_path)}
						<li class="mb_lg">
							<p class="mb_sm">
								<SplitText text={texts.api_from} slots={['module']}>
									{#snippet children()}<ModuleLink module_path={from_path} />{/snippet}
								</SplitText>
							</p>
							<div class="row_wrap gap_md">
								{#each entries as entry (entry.name)}
									<DeclarationLink name={entry.name} module_path={from_path}>
										{#if entry.typeOnly}
											<small>{texts.api_re_export_type()}</small>
										{/if}{entry.name}
									</DeclarationLink>
								{/each}
							</div>
						</li>
					{/each}
					{#each module.external_re_exports_by_specifier as [specifier, entries] (specifier)}
						<li class="mb_lg">
							<p class="mb_sm">
								<SplitText text={texts.api_from} slots={['module']}>
									{#snippet children()}<code>{specifier}</code>{/snippet}
								</SplitText>
							</p>
							<div class="row_wrap gap_md">
								{#each entries as entry (entry.name)}
									<span class="chip">
										{#if entry.typeOnly}
											<small>{texts.api_re_export_type()}</small>
										{/if}{#if entry.originalName}
											<small>{texts.api_original_name({ name: entry.originalName })}</small>
										{/if}{entry.name}
									</span>
								{/each}
							</div>
						</li>
					{/each}
				</ul>
			</TomeSection>
		{/if}

		<!-- Depends on section -->
		{#if module.has_dependencies}
			<TomeSection>
				<TomeSectionHeader text={texts.api_depends_on()} fragment="Depends-on" />
				<ul>
					{#each module.dependencies as dep_path (dep_path)}
						<li>
							<ModuleLink module_path={dep_path} />
						</li>
					{/each}
				</ul>
			</TomeSection>
		{/if}

		<!-- Imported by section -->
		{#if module.has_dependents}
			<TomeSection>
				<TomeSectionHeader text={texts.api_imported_by()} fragment="Imported-by" />
				<ul>
					{#each module.dependents as dependent_path (dependent_path)}
						<li>
							<ModuleLink module_path={dependent_path} />
						</li>
					{/each}
				</ul>
			</TomeSection>
		{/if}
	{/if}
</TomeContent>
