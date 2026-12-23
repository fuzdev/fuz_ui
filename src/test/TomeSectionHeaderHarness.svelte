<!--
@component

Test harness: renders `TomeSectionHeader`s in one `TomeSection`, one by default, adding
their page links to `docs_links`. `set_header_count` changes how many.
-->
<script lang="ts">
	import { docs_links_context, type DocsLinks } from '#lib/docs_helpers.svelte.ts';
	import TomeSection from '#lib/TomeSection.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';

	const {
		docs_links,
		text,
		initial_header_count = 1
	}: { docs_links: DocsLinks; text: string; initial_header_count?: number } = $props();

	// svelte-ignore state_referenced_locally
	let header_count = $state.raw(initial_header_count);
	export const set_header_count = (value: number): void => {
		header_count = value;
	};

	// svelte-ignore state_referenced_locally
	docs_links_context.set(docs_links);
</script>

<TomeSection>
	{#each { length: header_count }}<TomeSectionHeader {text} />{/each}
</TomeSection>
