<!--
@component

The title of the tome in `tome_context`: an `h1` on the tome's own page, and elsewhere an
`h2` that links to it. It adds the tome to the page links.
-->
<script lang="ts">
	import { onDestroy } from 'svelte';
	import { strip_end } from '@fuzdev/fuz_util/string.ts';
	import { page } from '$app/state';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import { tome_context, tome_to_title } from './tome.ts';
	import Hashlink from './Hashlink.svelte';
	import { docs_links_context, to_docs_path_info } from './docs_helpers.svelte.ts';

	// eslint-disable-next-line @typescript-eslint/no-duplicate-type-constituents
	const props: SvelteHTMLElements['h1'] | SvelteHTMLElements['h2'] = $props();

	const get_tome = tome_context.get('`TomeHeader` must be inside a `TomeContent`');
	const tome = $derived(get_tome());

	const docs_links = docs_links_context.get(
		'`TomeHeader` requires `docs_links_context`, which `Docs` sets'
	);

	// The slug is the route segment + anchor fragment; only the visible label uses `title`.
	const fragment = $derived(tome.slug);
	const title = $derived(tome_to_title(tome));

	const id = $props.id();

	// not in an effect, so the server renders the page links
	onDestroy(
		docs_links.add(
			{
				id,
				get text() {
					return title;
				},
				get fragment() {
					return fragment;
				},
				tag: undefined,
				depth: 1,
				parent_id: undefined
			},
			page.url.pathname
		)
	);

	// the tag renders through `svelte:element`, so declare it for fuz_css extraction
	// @fuz-elements h1 h2
	const { path, path_is_selected } = $derived(
		to_docs_path_info(fragment, strip_end(page.url.pathname, '/'), docs_links.root_path)
	);
</script>

<svelte:element
	this={path_is_selected ? 'h1' : 'h2'}
	{...props}
	class={['tome-header', props.class]}
>
	{#if path_is_selected}
		{@render content(title)}
	{:else}
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
		<a href={path}>{@render content(title)}</a>
	{/if}
	<Hashlink {fragment} />
</svelte:element>

{#snippet content(text: string)}
	{text}
{/snippet}

<style>
	.tome-header {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: var(--space_xl4);
	}
	.tome-header:hover {
		--hashlink_opacity: 1;
	}
</style>
