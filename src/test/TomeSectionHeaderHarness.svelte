<!--
@component

Test harness: renders the `texts` as `TomeSectionHeader`s in one `TomeSection`, adding their
page links to `docs_links`. `set_texts` changes them. A changed text replaces its header, or
with `keep_headers` renames it. Each of `inner_texts` heads a section of its own inside that one.
-->
<script lang="ts">
	import { docs_links_context, type DocsLinks } from '#lib/docs_helpers.svelte.ts';
	import TomeSection from '#lib/TomeSection.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';

	const {
		docs_links,
		initial_texts = ['Section'],
		inner_texts = [],
		keep_headers = false
	}: {
		docs_links: DocsLinks;
		initial_texts?: Array<string>;
		inner_texts?: Array<string>;
		keep_headers?: boolean;
	} = $props();

	// svelte-ignore state_referenced_locally
	let texts = $state.raw(initial_texts);
	export const set_texts = (value: Array<string>): void => {
		texts = value;
	};

	// svelte-ignore state_referenced_locally
	docs_links_context.set(docs_links);
</script>

<TomeSection>
	{#each texts as text, i (keep_headers ? i : text)}<TomeSectionHeader {text} />{/each}
	{#each inner_texts as text (text)}<TomeSection><TomeSectionHeader {text} /></TomeSection>{/each}
</TomeSection>
