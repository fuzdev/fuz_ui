<script lang="ts">
	import type { Module } from './module.svelte.ts';
	import ModuleLink from './ModuleLink.svelte';
	import TomeSection from './TomeSection.svelte';
	import TomeSectionHeader from './TomeSectionHeader.svelte';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';

	const {
		modules,
		search_query = ''
	}: {
		modules: Array<Module>;
		/**
		 * The query that `modules` was filtered by, which decides what an empty list shows: a
		 * message that nothing matched, or nothing when the query is blank.
		 */
		search_query?: string;
	} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const has_search = $derived(search_query.trim().length > 0);
</script>

{#if modules.length > 0 || has_search}
	<TomeSection>
		<TomeSectionHeader text={texts.api_modules()} fragment="Modules" />
		{#if modules.length === 0}
			<p class="text_70">{texts.api_no_modules_match()}</p>
		{:else}
			<ul class="modules-list">
				{#each modules as module (module.path)}
					<li>
						<ModuleLink module_path={module.path} />
					</li>
				{/each}
			</ul>
		{/if}
	</TomeSection>
{/if}

<style>
	.modules-list {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space_xs);
		padding: 0;
		list-style: none;
	}
	.modules-list li {
		margin: 0;
	}
</style>
