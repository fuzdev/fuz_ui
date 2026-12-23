<!--
@component

All of the docs on one page: the library's summary, then each tome.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import type { Library } from './library.svelte.ts';
	import type { Tome } from './tome.ts';
	import LibrarySummary from './LibrarySummary.svelte';

	const {
		tomes,
		library,
		repo_name,
		content,
		header,
		...rest
	}: SvelteHTMLElements['div'] & {
		tomes: Array<Tome>;
		library: Library;
		/** Passed to the `LibrarySummary`, so unused when there's a `header`. */
		repo_name?: Snippet<[repo_name: string]>;
		/** Replaces the tomes. */
		content?: Snippet;
		/** Replaces the `LibrarySummary`. */
		header?: Snippet;
	} = $props();
</script>

<div {...rest} class={['width_atmost_md', rest.class]}>
	{#if header}
		{@render header()}
	{:else}
		<div class="box mb_xl5">
			<LibrarySummary {library} {repo_name} />
		</div>
	{/if}
	<div>
		{#if content}
			{@render content()}
		{:else}
			{#each tomes as tome (tome)}
				<tome.Component />
			{/each}
		{/if}
	</div>
</div>
