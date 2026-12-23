<!--
@component

The links from the site's root down to a path, one for each of its segments.
-->
<script lang="ts">
	import { parse_path_pieces, type PathPiece } from '@fuzdev/fuz_util/path.ts';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { Snippet } from 'svelte';
	import { strip_start, ensure_end } from '@fuzdev/fuz_util/string.ts';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import Svg from './Svg.svelte';
	import { site_context } from './site.svelte.ts';

	const {
		path,
		selected_path,
		root_path,
		base_path,
		separator,
		piece,
		children,
		...rest
	}: SvelteHTMLElements['div'] & {
		/** Starts with a slash and leaves out the base path. Defaults to the current page's. */
		path?: string | undefined;
		/**
		 * The path of the link marked as selected, written as `path` is. Defaults to `path`,
		 * and `null` marks none.
		 */
		selected_path?: string | null | undefined;
		/**
		 * Where the root link goes, prefixed with a slash and relative to the base path,
		 * e.g. `'/docs'` on a home page, where linking to the root would link to itself.
		 * Defaults to the root.
		 */
		root_path?: string;
		/** Prefixed to every link, without a trailing slash. Defaults to the app's base path. */
		base_path?: string;
		separator?: Snippet;
		/**
		 * Content of each path piece's link, which keeps its `href`.
		 * Defaults to the piece's `name`, its path segment.
		 */
		piece?: Snippet<[path_piece: Extract<PathPiece, { type: 'piece' }>]>;
		/**
		 * Content of the root link. Defaults to the `site_context` icon rendered as
		 * an `Svg`, then the `site_context` glyph, then `•`.
		 */
		children?: Snippet;
	} = $props();

	const site = site_context.get_maybe();
	const icon_data = $derived(site?.icon ?? null);
	const glyph_text = $derived(site?.glyph ?? null);

	const final_base_path = $derived(base_path ?? resolve('/').slice(0, -1));

	const final_path = $derived(path ?? strip_start(page.url.pathname, final_base_path));

	const final_selected_path = $derived(
		selected_path === null ? null : (selected_path ?? final_path)
	);

	const path_pieces = $derived(parse_path_pieces(final_path));

	const root_href = $derived(
		root_path === undefined ? ensure_end(final_base_path, '/') : final_base_path + root_path
	);

	// TODO animate these
	// `transition:slide={{axis: 'x'}}`
</script>

<div {...rest} class={['breadcrumb', rest.class]}>
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
	<a href={root_href} class={{ selected: root_href === final_base_path + final_selected_path }}>
		{#if children}
			{@render children()}
		{:else if icon_data}
			<Svg data={icon_data} size="1em" />
		{:else if glyph_text}
			{glyph_text}
		{:else}
			•
		{/if}
	</a>{#each path_pieces as path_piece (path_piece)}
		{#if path_piece.type === 'piece'}
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve --><a
				href={final_base_path + path_piece.path}
				class={{ selected: path_piece.path === final_selected_path }}
			>
				{#if piece}{@render piece(path_piece)}{:else}{path_piece.name}{/if}
			</a>
		{:else}
			<span class="separator">
				{#if separator}{@render separator()}{:else}/{/if}
			</span>
		{/if}
	{/each}
</div>

<style>
	.breadcrumb {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		font-size: var(--font_size, var(--font_size_md));
	}
	/* at least one line of text tall, so a root link holding only an icon is as tall as a
	 * breadcrumb with path pieces, and the layout around it doesn't shift between pages */
	a {
		position: relative;
		z-index: 1;
		padding: 0 calc(var(--font_size, var(--font_size_md)) * 0.5);
		display: flex;
		align-items: center;
		min-height: 1lh;
	}
	.separator {
		position: relative;
		z-index: 0;
		display: flex;
		justify-content: center;
		align-items: center;
		width: 0;
	}
</style>
