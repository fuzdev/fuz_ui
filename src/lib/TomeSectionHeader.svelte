<!--
@component

The heading of the `TomeSection` it's in, with a hashlink. It adds the section to the page
links, except on the docs root. It throws outside a `TomeSection`.
-->
<script lang="ts">
	import { onDestroy, type Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';

	import Hashlink from './Hashlink.svelte';
	import {
		register_section_header_context,
		section_depth_context,
		section_id_context
	} from './TomeSection.svelte';
	import { docs_links_context, docs_slugify, type DocsLinkTag } from './docs_helpers.svelte.ts';
	import { href_is_current_page } from './page_helpers.ts';

	const {
		text,
		fragment: fragment_prop,
		tag,
		children,
		...rest
	}: // eslint-disable-next-line @typescript-eslint/no-duplicate-type-constituents
		(SvelteHTMLElements['h2'] | SvelteHTMLElements['h3'] | SvelteHTMLElements['h4']) & {
			/** The text of the page link, and of the heading when there are no `children`. */
			text: string;
			/**
			 * The section's fragment, the target of its hashlink and page link, used as is.
			 * Defaults to `text` through `docs_slugify`. Pass one when `text` is translated, so
			 * the fragment stays the same across languages. Pass one too when `docs_slugify`
			 * leaves nothing of `text`, as with `日本語`.
			 */
			fragment?: string;
			/** Defaults to `h2` for a top section, `h3` for one inside it, and `h4` for any deeper. */
			tag?: DocsLinkTag;
			children?: Snippet;
		} = $props();

	const fragment = $derived(fragment_prop ?? docs_slugify(text));

	const register_section_header = register_section_header_context.get(
		'`TomeSectionHeader` must be inside a `TomeSection`'
	);

	const docs_links = docs_links_context.get();

	// the tag renders through `svelte:element`, so declare it for fuz_css extraction
	// @fuz-elements h2 h3 h4

	const depth = section_depth_context.get();
	const final_tag = $derived(tag ?? (depth === 1 ? 'h2' : depth === 2 ? 'h3' : 'h4'));

	const section_id = section_id_context.get();

	const parent_section_id = register_section_header(() => fragment);

	// not in an effect, so the server renders the page links; `Docs` remounts its page when the
	// pathname changes, so the page is read once
	if (!href_is_current_page(resolve(docs_links.root_path as any), page.url)) {
		onDestroy(
			docs_links.add(
				{
					id: section_id,
					get text() {
						return text;
					},
					get fragment() {
						return fragment;
					},
					get tag() {
						return final_tag;
					},
					depth,
					parent_id: parent_section_id
				},
				page.url.pathname
			)
		);
	}
</script>

<header>
	<svelte:element this={final_tag} {...rest} class={['tome-section-header', rest.class]}>
		<div class="flex:1">
			{#if children}
				{@render children()}
			{:else}
				{text}
			{/if}
		</div>
		<Hashlink {fragment} />
	</svelte:element>
</header>

<style>
	.tome-section-header {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.tome-section-header:hover {
		--hashlink_opacity: 1;
	}
</style>
