<!--
@component

The tome menu, grouped by category in the order the tomes first name them, with the current
tome marked.

@cssprop --docs_menu_category_spacing - margin above and below each category, `--space_xl6`
by default
-->
<script lang="ts">
	import { page } from '$app/state';
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import DocsList from './DocsList.svelte';
	import { tome_to_pathname, tome_to_title, type DocsMenuTome } from './tome.ts';
	import { href_is_current_page } from './page_helpers.ts';
	import DocsMenuHeader from './DocsMenuHeader.svelte';

	const {
		tomes,
		children,
		...rest
	}: SvelteHTMLElements['div'] & {
		/**
		 * Only the slug, title, and category are read, so a site's own nav can list tomes
		 * without importing their components.
		 */
		tomes: Array<DocsMenuTome>;
		/** Replaces the header of each category. */
		children?: Snippet<[category: string]>;
	} = $props();

	// a `Map` and not an object, which would put integer-like categories first
	const tomes_by_category = $derived.by(() => {
		// eslint-disable-next-line svelte/prefer-svelte-reactivity
		const result: Map<string, Array<DocsMenuTome>> = new Map();
		for (const tome of tomes) {
			const group = result.get(tome.category);
			if (group) {
				group.push(tome);
			} else {
				result.set(tome.category, [tome]);
			}
		}
		return result;
	});
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -->

<DocsList {...rest} margin={false} class={['docs-menu', rest.class]}>
	<ul class="unstyled">
		{#each tomes_by_category as [category, tomes] (category)}
			<li class="category">
				{#if children}
					{@render children(category)}
				{:else}
					<DocsMenuHeader>{category}</DocsMenuHeader>
				{/if}
				<ul class="unstyled">
					{#each tomes as item (item)}
						{const pathname = $derived(tome_to_pathname(item))}
						{const current = $derived(href_is_current_page(pathname, page.url))}
						<li>
							<a
								class={['menuitem', { selected: current }]}
								href={pathname}
								aria-current={current ? 'page' : undefined}
							>
								<div class="ellipsis">{tome_to_title(item)}</div>
							</a>
						</li>
					{/each}
				</ul>
			</li>
		{/each}
	</ul>
</DocsList>

<style>
	.category {
		margin: var(--docs_menu_category_spacing, var(--space_xl6)) 0;
	}
</style>
