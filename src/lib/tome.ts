import { resolve } from '$app/paths';
import type { Component } from 'svelte';
import { ensure_end, ensure_start } from '@fuzdev/fuz_util/string.ts';

import { create_context } from './context_helpers.ts';
import { DOCS_PATH_DEFAULT } from './docs_helpers.svelte.ts';

/** The tomes by slug, set by `Docs`. */
export const tomes_context = create_context<() => Map<string, Tome>>();

/** The tome whose content is rendering, set by `TomeContent`. */
export const tome_context = create_context<() => Tome>();

/** A documentation page registered with `Docs` and looked up through `tomes_context`. */
export interface Tome {
	/** Identifies the tome, and is the last segment of its route, so it must be URL-safe. */
	slug: string;
	/** The label in menus, headings, and links. Defaults to `slug`. */
	title?: string;
	// TODO maybe now this makes sense with mdz? summary: string;
	category: string;
	Component: Component<any, any>;
	/** Slugs to link beside the page. An unknown one is skipped without a warning. */
	related_tomes: Array<string>;
	/**
	 * Module paths to link beside the page, relative to `src/lib` with the source extension,
	 * e.g. `tome.ts`. An unknown one is skipped without a warning.
	 */
	related_modules: Array<string>;
	/** Declaration names to link beside the page. An unknown one is skipped without a warning. */
	related_declarations: Array<string>;
}

/** The fields of a `Tome` that `DocsMenu` reads, so a nav can list tomes without their components. */
export type DocsMenuTome = Pick<Tome, 'slug' | 'title' | 'category'>;

/**
 * The path of a tome's page, passed through SvelteKit's `resolve`, which adds the app's
 * base path. With SvelteKit's default `paths.relative` it's relative to the page in a server
 * render, so compare it with `href_is_current_page`, not `===`.
 *
 * @param docs_path - without the base path, so not `DOCS_PATH`. The root in
 * `docs_links_context` isn't read, so pass its `root_path` for one other than `/docs`
 * @param hash - URL fragment to append, with or without the `#`
 */
export const tome_to_pathname = (
	item: Pick<Tome, 'slug'> | string,
	docs_path = DOCS_PATH_DEFAULT,
	hash?: string
): string => {
	const slug = typeof item === 'string' ? item : item.slug;
	const path = ensure_end(ensure_start(docs_path, '/'), '/') + slug;
	return resolve((hash ? path + ensure_start(hash, '#') : path) as any);
};

/** The tome's `title`, or its `slug` without one. */
export const tome_to_title = (tome: Pick<Tome, 'slug' | 'title'>): string =>
	tome.title ?? tome.slug;

/**
 * Looks up a tome given to `Docs`. It reads `tomes_context`, so call it while a component
 * initializes.
 *
 * @throws Error if no tome has the slug, or outside `Docs`
 */
export const tome_get_by_slug = (slug: string): Tome => {
	const get_tomes = tomes_context.get(
		'`tome_get_by_slug` requires `tomes_context`, which `Docs` sets'
	);
	const tome = get_tomes().get(slug);
	if (!tome) throw Error(`unable to find tome "${slug}"`);
	return tome;
};
