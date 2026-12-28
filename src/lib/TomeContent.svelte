<!--
@component

Wraps a tome's content under its header, and sets `tome_context` for them. Render it inside
`Docs`.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';

	import TomeHeader from './TomeHeader.svelte';
	import { tome_context, type Tome } from './tome.ts';
	import { DOCS_PATH_DEFAULT, docs_links_context } from './docs_helpers.svelte.ts';
	import { intersect, type OnIntersect } from './intersect.svelte.ts';
	import { href_is_current_page } from './page_helpers.ts';

	const {
		tome,
		docs_path = DOCS_PATH_DEFAULT,
		header,
		children,
		...rest
	}: SvelteHTMLElements['section'] & {
		tome: Tome;
		/**
		 * The docs root as a route, without the app's base path. `TomeHeader` ignores it and
		 * links under `/docs`.
		 */
		docs_path?: string;
		/**
		 * Replaces the `TomeHeader`. The tome is then missing from the page links, since
		 * `TomeHeader` adds it.
		 */
		header?: Snippet;
		children: Snippet;
	} = $props();

	const docs_links = docs_links_context.get();

	tome_context.set(() => tome);

	const fragment = $derived(tome.slug);

	const at_root = $derived(href_is_current_page(resolve(docs_path as any), page.url));

	let in_view = $state.raw(false);

	const track_in_view: OnIntersect = ({ intersecting }) => {
		in_view = intersecting;
	};

	// the cleanup takes the fragment that was added, whatever the tome is by then
	$effect(() => {
		if (!in_view) return;
		const added = fragment;
		docs_links.fragments_onscreen.add(added);
		return () => docs_links.fragments_onscreen.delete(added);
	});
</script>

<section
	{...rest}
	class={['tome-content width_atmost_md mb_xl9', rest.class]}
	{@attach intersect(() => (at_root ? track_in_view : null))}
>
	<header class="mb_xl3 sticky top:0" {@attach intersect(() => (at_root ? null : track_in_view))}>
		{#if header}
			{@render header()}
		{:else}
			<TomeHeader />
		{/if}
	</header>
	{@render children()}
</section>
