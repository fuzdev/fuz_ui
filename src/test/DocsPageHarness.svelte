<!--
@component

Test harness: renders `Component` with `props` under the docs links, a fake library, and
`tomes`, and under `tome_context` when given a `tome`.
-->
<script lang="ts">
	import type { Component as SvelteComponent } from 'svelte';

	import { DocsLinks, docs_links_context } from '#lib/docs_helpers.svelte.ts';
	import { library_context } from '#lib/library.svelte.ts';
	import { tome_context, tomes_context, type Tome } from '#lib/tome.ts';
	import { fake_library } from './library_test_helpers.ts';

	const {
		Component,
		props = {},
		tomes = [],
		tome
	}: {
		Component: SvelteComponent<any>;
		props?: Record<string, unknown>;
		tomes?: Array<Tome>;
		tome?: Tome;
	} = $props();

	docs_links_context.set(new DocsLinks());
	library_context.set(() => fake_library());
	tomes_context.set(() => new Map(tomes.map((t) => [t.slug, t])));
	// svelte-ignore state_referenced_locally
	if (tome) tome_context.set(() => tome);
</script>

<Component {...props} />
