<script lang="ts">
	import { page } from '$app/state';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import DocsList from './DocsList.svelte';
	import { docs_links_context } from './docs_helpers.svelte.ts';
	import { fuz_ui_labels_context } from './fuz_ui_labels.ts';

	const rest: SvelteHTMLElements['div'] = $props();

	const get_labels = fuz_ui_labels_context.get();
	const labels = $derived(get_labels());

	const docs_links = docs_links_context.get();

	const hash = $derived(page.url.hash.slice(1));
</script>

<DocsList {...rest} class="docs-page-links {rest.class}">
	<h4 class="mb_sm">{labels.docs_page_links()}</h4>
	{@render content()}
</DocsList>

{#snippet content()}
	<nav aria-label={labels.docs_page_links()} class="width:100%">
		<ul class="unstyled">
			{#each docs_links.docs_links as item (item.id)}
				<li
					role="none"
					class={{ pl_xl: item.depth === 2, pl_xl2: item.depth === 3, pl_xl3: item.depth >= 4 }}
				>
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
