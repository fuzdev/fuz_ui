<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import DocsMenu from './DocsMenu.svelte';
	import type { Tome } from './tome.ts';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';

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

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());
</script>

<nav
	{...rest}
	aria-label={rest['aria-label'] ?? texts.docs_secondary_nav()}
	class={['docs-secondary-nav p_md', rest.class]}
>
	{@render header?.()}
	<DocsMenu {tomes} />
	{@render footer?.()}
</nav>
