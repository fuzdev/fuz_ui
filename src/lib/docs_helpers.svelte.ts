import { resolve } from '$app/paths';
import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import { ensure_end, ensure_start } from '@fuzdev/fuz_util/string.ts';
import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';

import { create_context } from './context_helpers.ts';

/**
 * The current docs page's links. `Docs` sets it unless an ancestor already has.
 *
 * The page's headers add their links as they render, so in a server render read them only
 * after the page's content. An earlier read finds none, and `DocsLinks.docs_links` then stays
 * empty for the rest of that render. The browser fills it in.
 */
export const docs_links_context = create_context<DocsLinks>();

/**
 * Converts text to a URL fragment, keeping its case, unlike `slugify` from
 * `@fuzdev/fuz_util/path.ts`. Characters other than whitespace, ASCII letters and digits, `_`,
 * `$`, and `-` are removed, so text without an ASCII letter or digit can give `''`. Each run of
 * whitespace and hyphens in the rest becomes one hyphen, dropped at either end.
 */
export const docs_slugify = (str: string): string => {
	return (
		str
			.trim()
			.replace(/\s+/g, '-')
			// Remove invalid characters (keep letters, digits, _, $, -)
			.replace(/[^\w$-]/g, '')
			// after the removal, which can leave hyphens side by side
			.replace(/-+/g, '-')
			// Remove leading/trailing hyphens
			.replace(/^-+|-+$/g, '')
	);
};

/** The default docs root as a route, without the app's base path. */
export const DOCS_PATH_DEFAULT = '/docs';
/** The default docs root as a link's `href`, with the app's base path. */
export const DOCS_PATH = resolve('/docs');
/** The default API docs root as a link's `href`, with the app's base path. */
export const DOCS_API_PATH = DOCS_PATH + '/api';

/**
 * The path of the docs page `path_slug`, and whether the current `pathname` is on it.
 *
 * `path` goes through SvelteKit's `resolve`, as in `tome_to_pathname`. `path_segment` is the
 * last segment of `pathname`.
 *
 * `path_is_selected` compares only the last segment of `pathname`, so it's true at any path
 * that ends in the slug, and false when the pathname has a trailing slash.
 *
 * @param root_path - without the app's base path
 */
export const to_docs_path_info = (
	path_slug: string,
	pathname: string,
	root_path = DOCS_PATH_DEFAULT
): { path: string; path_is_selected: boolean; path_segment: string | undefined } => {
	const path_segment = pathname.split('/').at(-1);
	const path = resolve((ensure_end(ensure_start(root_path, '/'), '/') + path_slug) as any);
	const path_is_selected = path_segment === path_slug; // messy but works
	return { path, path_is_selected, path_segment };
};

export type DocsLinkTag = 'h2' | 'h3' | 'h4';

export interface DocsLinkInfo {
	/** For a section's link, its `section_id_context` value. */
	readonly id: string;
	readonly text: string;
	/** Without the `#`. */
	readonly fragment: string;
	readonly tag: DocsLinkTag | undefined;
	/** `1` for tomes and the page's top sections, and one more for each level of nesting. */
	readonly depth: number;
	/** Sorts the link among its siblings. */
	readonly order: number;
	/** The `id` of the link this one nests under. */
	readonly parent_id: string | undefined;
}

/**
 * The links to the current page's tomes and sections, which their headers add as they
 * initialize, on the server too, and remove as they unmount.
 */
export class DocsLinks {
	/** The docs root as a route, without the app's base path. */
	readonly root_path: string;

	readonly links: SvelteMap<string, DocsLinkInfo> = new SvelteMap();

	/**
	 * The order given to each `pathname#fragment`, kept after its link is removed so that a
	 * remount doesn't move it.
	 */
	readonly #fragment_to_order: Map<string, number> = new Map();

	/**
	 * The links as a flattened tree: each is followed by its children, and siblings are in the
	 * order first added. A link whose `parent_id` matches no link is left out, along with its
	 * children.
	 */
	readonly docs_links: Array<DocsLinkInfo> = $derived.by(() => {
		// Build parent-child map
		const children_map: Map<string | undefined, Array<DocsLinkInfo>> = new Map();

		for (const link of this.links.values()) {
			if (!children_map.has(link.parent_id)) {
				children_map.set(link.parent_id, []);
			}
			children_map.get(link.parent_id)!.push(link);
		}

		// Sort siblings by order
		for (const siblings of children_map.values()) {
			siblings.sort((a, b) => a.order - b.order);
		}

		// Flatten tree with depth-first traversal
		const result: Array<DocsLinkInfo> = [];
		const traverse = (parent_id: string | undefined) => {
			const children = children_map.get(parent_id) || [];
			for (const child of children) {
				result.push(child);
				traverse(child.id); // recursively add children
			}
		};

		traverse(undefined); // start with root nodes (no parent)
		return result;
	});

	/** The fragments of the sections in view, highlighted by `DocsPageLinks`. */
	readonly fragments_onscreen: SvelteSet<string> = new SvelteSet();

	constructor(root_path = DOCS_PATH_DEFAULT) {
		this.root_path = root_path;
	}

	/**
	 * Adds a link, in place of any with its `id`, whose order it takes. A fragment added again
	 * on the same page keeps its first order.
	 *
	 * @param link - its `text`, `fragment`, and `tag` can be getters over state, which the link
	 * then follows
	 * @param pathname - the page's
	 * @returns a function that removes the link
	 */
	add(link: OmitStrict<DocsLinkInfo, 'order'>, pathname: string): () => void {
		const { id, depth, parent_id } = link;

		const order_key = `${pathname}#${link.fragment}`;
		const order =
			this.#fragment_to_order.get(order_key) ??
			this.links.get(id)?.order ??
			this.#fragment_to_order.size;
		this.#fragment_to_order.set(order_key, order);

		const info: DocsLinkInfo = {
			id,
			depth,
			order,
			parent_id,
			get text() {
				return link.text;
			},
			get fragment() {
				return link.fragment;
			},
			get tag() {
				return link.tag;
			}
		};
		this.links.set(id, info);
		return () => {
			if (this.links.get(id) === info) this.links.delete(id);
		};
	}
}
