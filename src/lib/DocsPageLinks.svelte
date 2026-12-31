<!--
@component

The links in `docs_links_context`, marking the current hash and highlighting the sections in
view. Render it after the page's content, or it's empty until the browser fills it in
(`docs_links_context`).
-->
<script lang="ts">
	import { page } from '$app/state';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import DocsList from './DocsList.svelte';
	import { docs_links_context } from './docs_helpers.svelte.ts';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';

	const rest: SvelteHTMLElements['div'] = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const docs_links = docs_links_context.get(
		'`DocsPageLinks` requires `docs_links_context`, which `Docs` sets'
	);

	// decoded, as the links' fragments are
	const hash = $derived.by(() => {
		const encoded = page.url.hash.slice(1);
		try {
			return decodeURIComponent(encoded);
		} catch {
			return encoded; // a stray `%`
		}
	});
</script>

<DocsList {...rest} class={['docs-page-links', rest.class]}>
	<h4 class="mb_sm">{texts.docs_page_links()}</h4>
	{@render content()}
</DocsList>

{#snippet content()}
	<nav aria-label={texts.docs_page_links()} class="width:100%">
		<ul class="unstyled">
			{#each docs_links.docs_links as item (item.id)}
				<li class={{ pl_xl: item.depth === 2, pl_xl2: item.depth === 3, pl_xl3: item.depth >= 4 }}>
					<a
						class={[
							'menuitem',
							{
								// a field's fragment (`Name.field`) selects the declaration it belongs to
								selected: item.fragment === hash || hash.startsWith(item.fragment + '.'),
								highlighted: docs_links.fragments_onscreen.has(item.fragment)
							}
						]}
						href="#{item.fragment}"
					>
						<div class="ellipsis">{item.text}</div>
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/snippet}
