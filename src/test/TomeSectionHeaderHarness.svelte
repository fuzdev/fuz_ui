<!--
@component

Test harness: renders a `TomeSectionHeader` in a `TomeSection`, adding its page link to
`docs_links`.
-->
<script lang="ts">
	import { docs_links_context, type DocsLinks } from '#lib/docs_helpers.svelte.ts';
	import TomeSection from '#lib/TomeSection.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';

	const { docs_links, text }: { docs_links: DocsLinks; text: string } = $props();

	// svelte-ignore state_referenced_locally
	docs_links_context.set(docs_links);
</script>

<TomeSection><TomeSectionHeader {text} /></TomeSection>
