<!--
@component

Test harness: renders `Component` with `props` under `docs_links` and a `library`
(by default none and a fake, empty one), a theme state, and `tomes`, and under `tome_context` when given a `tome`.
-->
<script lang="ts">
	import type { Component as SvelteComponent } from 'svelte';

	import { DocsLinks, docs_links_context } from '#lib/docs_helpers.svelte.ts';
	import { library_context, type Library } from '#lib/library.svelte.ts';
	import { ThemeState, theme_state_context } from '#lib/theme_state.svelte.ts';
	import { tome_context, tomes_context, type Tome } from '#lib/tome.ts';
	import { fake_library } from './library_test_helpers.ts';

	const {
		Component,
		props = {},
		tomes = [],
		tome,
		library = fake_library(),
		docs_links = new DocsLinks()
	}: {
		Component: SvelteComponent<any>;
		props?: Record<string, unknown>;
		tomes?: Array<Tome>;
		tome?: Tome;
		library?: Library;
		docs_links?: DocsLinks;
	} = $props();

	// svelte-ignore state_referenced_locally
	docs_links_context.set(docs_links);
	library_context.set(() => library);
	theme_state_context.set(() => new ThemeState());
	tomes_context.set(() => new Map(tomes.map((t) => [t.slug, t])));
	// svelte-ignore state_referenced_locally
	if (tome) tome_context.set(() => tome);
</script>

<Component {...props} />
