<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import DocsMenu from './DocsMenu.svelte';
	import type { Tome } from './tome.ts';
	import { fuz_ui_labels_context } from './fuz_ui_labels.ts';

	const {
		tomes,
		header,
		footer,
		...rest
	}: SvelteHTMLElements['nav'] & {
		tomes: Array<Tome>;
		/** Rendered above the menu, e.g. links to the site's other sections. */
		header?: Snippet;
		/** Rendered below the menu. */
		footer?: Snippet;
	} = $props();

	const get_labels = fuz_ui_labels_context.get();
	const labels = $derived(get_labels());
</script>

<nav aria-label={labels.secondary_nav()} {...rest} class={['docs-secondary-nav p_md', rest.class]}>
	{@render header?.()}
	<DocsMenu {tomes} />
	{@render footer?.()}
</nav>
