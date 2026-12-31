<!--
@component

All of the docs on one page: the library's summary, then each tome. Render it inside `Docs`,
whose tomes and library it reads from context.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import { library_context } from './library.svelte.ts';
	import { tomes_context } from './tome.ts';
	import LibrarySummary from './LibrarySummary.svelte';

	const {
		repo_name,
		header,
		...rest
	}: SvelteHTMLElements['div'] & {
		/** Passed to the `LibrarySummary`, so unused when there's a `header`. */
		repo_name?: Snippet<[repo_name: string]>;
		/** Replaces the `LibrarySummary`. */
		header?: Snippet;
	} = $props();

	const get_tomes = tomes_context.get('`DocsContent` requires `tomes_context`, which `Docs` sets');
	const get_library = library_context.get(
		'`DocsContent` requires `library_context`; set it in your docs layout'
	);
</script>

<div {...rest} class={['width_atmost_md', rest.class]}>
	{#if header}
		{@render header()}
	{:else}
		<div class="box mb_xl5">
			<LibrarySummary library={get_library()} {repo_name} />
		</div>
	{/if}
	<div>
		{#each get_tomes().values() as tome (tome)}
			<tome.Component />
		{/each}
	</div>
</div>
