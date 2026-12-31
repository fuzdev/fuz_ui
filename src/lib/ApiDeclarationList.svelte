<script lang="ts">
	import type { Declaration } from './declaration.svelte.ts';
	import DeclarationDetail from './DeclarationDetail.svelte';
	import TomeSection from './TomeSection.svelte';
	import TomeSectionHeader from './TomeSectionHeader.svelte';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';

	const {
		declarations,
		search_query = ''
	}: {
		declarations: Array<Declaration>;
		/**
		 * The query that `declarations` was filtered by, which picks the message for an empty
		 * list.
		 */
		search_query?: string;
	} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());
</script>

{#if declarations.length === 0}
	<section>
		{#if search_query.trim()}
			<p class="text_70">{texts.api_no_declarations_match()}</p>
		{:else}
			<p class="text_70">{texts.api_no_declarations()}</p>
		{/if}
	</section>
{:else}
	{#each declarations as declaration (`${declaration.module_path}:${declaration.name}`)}
		<TomeSection>
			<!-- Show the bare name; generic parameters are documented in the detail below (generics/type signature). -->
			<TomeSectionHeader text={declaration.name} fragment={declaration.name}>
				<span class="word-break:break-all">{declaration.name}</span>
			</TomeSectionHeader>
			<!-- the header's hashlink carries the `id` the declaration's url targets -->
			<article>
				<DeclarationDetail {declaration} />
			</article>
		</TomeSection>
	{/each}
{/if}
