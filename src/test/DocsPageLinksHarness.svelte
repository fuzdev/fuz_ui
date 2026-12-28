<!--
@component

Test harness: a tome with nested sections, with `DocsPageLinks` after it, and with `before`
another ahead of it.
-->
<script lang="ts">
	import { DocsLinks, docs_links_context } from '#lib/docs_helpers.svelte.ts';
	import DocsPageLinks from '#lib/DocsPageLinks.svelte';
	import TomeContent from '#lib/TomeContent.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
	import { create_test_tome } from './docs_test_helpers.ts';

	const {
		docs_links = new DocsLinks(),
		before = false
	}: { docs_links?: DocsLinks; before?: boolean } = $props();

	// svelte-ignore state_referenced_locally
	docs_links_context.set(docs_links);
</script>

{#if before}<DocsPageLinks />{/if}
<TomeContent tome={create_test_tome('a')}>
	<TomeSection>
		<TomeSectionHeader text="First" />
		<TomeSection><TomeSectionHeader text="Nested" /></TomeSection>
	</TomeSection>
	<TomeSection><TomeSectionHeader text="Second" /></TomeSection>
</TomeContent>
<DocsPageLinks />
