<!--
@component

The links from the site's root down to a path, one for each of its segments.

It's a `<nav>`, so don't wrap it in another.
-->
<script lang="ts">
	import { parse_path_pieces, type PathPiece } from '@fuzdev/fuz_util/path.ts';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { Snippet } from 'svelte';
	import { strip_end, strip_start, ensure_end } from '@fuzdev/fuz_util/string.ts';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';

	import Svg from './Svg.svelte';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';
	import { href_is_current_page } from './page_helpers.ts';
	import { site_context } from './site.svelte.ts';

	const {
		path,
		selected_path,
		root_path,
		base_path,
		separator,
		piece,
		children,
		label,
		...rest
	}: OmitStrict<SvelteHTMLElements['nav'], 'aria-label' | 'children'> & {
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
		/**
		 * The `nav`'s accessible name in place of the texts' `breadcrumb`. An `aria-labelledby` names
		 * it instead of either.
		 */
		label?: string;
	} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const site = site_context.get_maybe();
	const icon_data = $derived(site?.icon ?? null);
	const glyph_text = $derived(site?.glyph ?? null);

	// in a server render `resolve` can answer relative to the page
	const final_base_path = $derived(
		base_path ?? new URL(resolve('/'), page.url.href).pathname.slice(0, -1)
	);

	const final_path = $derived(path ?? strip_start(page.url.pathname, final_base_path));

	const final_selected_path = $derived.by(() => {
		if (selected_path === null) return null;
		const selected = selected_path ?? final_path;
		return selected === '/' ? selected : strip_end(selected, '/'); // as the pieces' paths are
	});

	const path_pieces = $derived(parse_path_pieces(final_path));

	const root_href = $derived(
		root_path === undefined ? ensure_end(final_base_path, '/') : final_base_path + root_path
	);

	// a `root_path` can lead where a piece does, and only one link is the current page's
	const root_is_piece = $derived(
		path_pieces.some((p) => p.type === 'piece' && final_base_path + p.path === root_href)
	);

	const to_link_attrs = (href: string, selected: boolean, can_be_current = true) => ({
		href,
		class: { selected },
		// the selected link can be of another page than the current one, as with a `path`
		'aria-current':
			can_be_current && selected && href_is_current_page(href, page.url)
				? ('page' as const)
				: undefined
	});

	// TODO animate these
	// `transition:slide={{axis: 'x'}}`
</script>

<nav {...rest} aria-label={label ?? texts.breadcrumb()} class={['breadcrumb', rest.class]}>
	<a
		{...to_link_attrs(
			root_href,
			root_href === final_base_path + final_selected_path,
			!root_is_piece
		)}
	>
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
			<a
				{...to_link_attrs(
					final_base_path + path_piece.path,
					path_piece.path === final_selected_path
				)}
			>
				{#if piece}{@render piece(path_piece)}{:else}{path_piece.name}{/if}
			</a>
		{:else}
			<span class="separator" aria-hidden="true">
				{#if separator}{@render separator()}{:else}/{/if}
			</span>
		{/if}
	{/each}
</nav>

<style>
	/* the order of fuz_css's layers, from its `style.css`. Keep this statement first: a layer's
		place is fixed where its name first appears, and this sheet may load before fuz_css's */
	@layer fuz.base, fuz.components, fuz.preferences, fuz.theme, fuz.utilities;
	@layer fuz.components {
		/* undoes fuz_css's flow margin on a `nav`, and yields to a caller's utility class */
		:where(.breadcrumb) {
			margin: 0;
		}
	}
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
