<!--
@component

Test harness: renders `DocsHarness` around a page that sets its own `<title>` at the
pathnames in `page_titles`, with another `Docs` in the page when `inner`.
-->
<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import { page } from '$app/state';

	import Docs from '#lib/Docs.svelte';
	import DocsHarness from './DocsHarness.svelte';
	import TitledPage from './TitledPage.svelte';

	const {
		page_titles = {},
		inner = false,
		...rest
	}: Omit<ComponentProps<typeof DocsHarness>, 'children'> & {
		page_titles?: Record<string, string>;
		inner?: boolean;
	} = $props();

	const page_title = $derived(page_titles[page.url.pathname]);
</script>

<DocsHarness {...rest}>
	{#if page_title !== undefined}
		<TitledPage title={page_title} />
	{/if}
	{#if inner}
		<Docs tomes={[]}>inner</Docs>
	{/if}
</DocsHarness>
