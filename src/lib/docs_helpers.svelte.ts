import { resolve } from '$app/paths';
import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import { ensure_end, ensure_start } from '@fuzdev/fuz_util/string.ts';

import { create_context } from './context_helpers.ts';

/** The current docs page's links. `Docs` sets it unless an ancestor already has. */
export const docs_links_context = create_context<DocsLinks>();

/**
 * Converts text to a URL fragment, keeping its case, unlike `slugify` from
 * `@fuzdev/fuz_util/path.ts`. Each run of whitespace and hyphens becomes one hyphen,
 * dropped at either end. Characters other than ASCII letters and digits, `_`, `$`, and `-`
 * are removed, so text without an ASCII letter or digit can give `''`.
 */
export const docs_slugify = (str: string): string => {
	return (
		str
			.trim()
			// Replace spaces and multiple hyphens with single hyphen
			.replace(/\s+/g, '-')
			.replace(/-+/g, '-')
			// Remove invalid characters (keep letters, digits, _, $, -)
			.replace(/[^\w$-]/g, '')
			// Remove leading/trailing hyphens
			.replace(/^-+|-+$/g, '')
	);
};

/** The docs root as a route, without the app's base path. */
export const DOCS_PATH_DEFAULT = '/docs';
/** The docs root as a link's `href`, with the app's base path. */
export const DOCS_PATH = resolve('/docs');
/** The API docs root as a link's `href`, with the app's base path. */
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
	/**
	 * Also the section's `section_id_context` value, when a `TomeSectionHeader` registered the
	 * link.
	 */
	id: string;
	text: string;
	/** Without the `#`. */
	fragment: string;
	tag: DocsLinkTag | undefined;
	/** `1` for tomes and the page's top sections, and one more for each level of nesting. */
	depth: number;
	/** Sorts the link among its siblings. */
	order: number;
	/** The `id` of the link this one nests under. */
	parent_id: string | undefined;
}

/**
 * The links to the current page's tomes and sections, which their headers add as they mount
 * and remove as they unmount.
 */
export class DocsLinks {
	/** The docs root as a route, without the app's base path. */
	readonly root_path: string;

	readonly links: SvelteMap<string, DocsLinkInfo> = new SvelteMap();

	/**
	 * The order given to each `pathname#fragment`, kept after its link is removed so that a
	 * remount doesn't move it.
	 */
	#fragment_to_order: Map<string, number> = new Map();

	#next_id = 0;

	/**
	 * Counts per instance and not per module, where a server would keep counting across
	 * requests and its ids wouldn't match the client's.
	 */
	#section_counter = 0;

	/** Counts per instance, as `#section_counter` does. */
	#order_counter = 0;

	/**
	 * The links as a flattened tree: each is followed by its children, and siblings are in the
	 * order first added. A link whose `parent_id` matches no link is left out, along with its
	 * children.
	 */
	docs_links = $derived.by(() => {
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
	 * Adds a link and returns its id. A fragment added again on the same page keeps its first
	 * order.
	 *
	 * @param fragment - without the `#`
	 * @param explicit_id - defaults to a generated id
	 */
	add(
		fragment: string,
		text: string,
		pathname: string,
		tag?: DocsLinkTag,
		depth = 1,
		parent_id?: string,
		explicit_id?: string
	): string {
		const id = explicit_id ?? 'docs_link_' + this.#next_id++;

		const page_fragment_key = `${pathname}#${fragment}`;
		const existing_order = this.#fragment_to_order.get(page_fragment_key);
		const order = existing_order ?? this.#order_counter++;

		if (existing_order === undefined) {
			this.#fragment_to_order.set(page_fragment_key, order);
		}

		this.links.set(id, { id, fragment, text, tag, depth, order, parent_id });
		return id;
	}

	remove(id: string): void {
		this.links.delete(id);
	}

	/** Returns an id unique within this instance, the same on the server and the client. */
	generate_section_id(): string {
		return `section_${this.#section_counter++}`;
	}
}
