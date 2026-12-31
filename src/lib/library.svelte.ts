import type { LibraryJson } from '@fuzdev/fuz_util/library_json.ts';
import { ensure_start, strip_end } from '@fuzdev/fuz_util/string.ts';
import type { Url } from '@fuzdev/fuz_util/url.ts';

import { create_context } from './context_helpers.ts';
import { DOCS_PATH_DEFAULT } from './docs_helpers.svelte.ts';
import { Declaration } from './declaration.svelte.ts';
import { Module } from './module.svelte.ts';
import {
	package_is_published,
	repo_name_parse,
	repo_url_github_owner,
	repo_url_parse,
	url_github_file,
	url_logo,
	url_npm_package
} from '@fuzdev/fuz_util/package_helpers.ts';

/**
 * A getter for the library that the docs components below it read. Set it with a closure
 * over reactive state, e.g. `library_context.set(() => library)`, so they follow a swapped
 * library without remounting. `ApiIndex` and `ApiModule` set it to their `library` prop for
 * their own subtree, so links resolve in the library they render.
 */
export const library_context = create_context<() => Library>();

/**
 * Sets `library_context` for the component's subtree to its `library` prop, or without one
 * to the ancestor's library. Call it while the component initializes.
 *
 * @param get_library_prop - a getter and not the value, so the subtree follows changes to
 * the prop
 * @param component_name - named in the error
 * @returns a getter for the library, which throws an `Error` when there's neither a prop
 * nor a context
 */
export const set_library_context_with_fallback = (
	get_library_prop: () => Library | undefined,
	component_name: string
): (() => Library) => {
	const get_outer = library_context.get_maybe();
	const get_library = (): Library => {
		const value = get_library_prop() ?? get_outer?.();
		if (!value) {
			throw Error(`\`${component_name}\` requires a \`library\` prop or a set \`library_context\``);
		}
		return value;
	};
	library_context.set(get_library);
	return get_library;
};

/** The route of the API docs that `Library.api_path` defaults to. */
export const LIBRARY_API_PATH_DEFAULT = DOCS_PATH_DEFAULT + '/api';

/**
 * Strips a trailing `/` from an API docs route, then adds a leading one if it's missing. The
 * site's root, `/` or `''`, gives `''`.
 */
export const parse_library_api_path = (value: string): string => {
	const path = ensure_start(strip_end(value, '/'), '/');
	return path === '/' ? '' : path;
};

/**
 * A package's API docs data: its `LibraryJson`, and the `Module` and `Declaration`
 * instances built from it.
 *
 * A library is immutable. To show other data, swap the instance that `library_context`
 * returns.
 *
 * The computed properties of the three classes are plain getters, and the costly ones cache
 * their value on first read. They aren't `$derived` because on the server Svelte memoizes a
 * `$derived` only when it's created during a render. A `Library` made at module scope would
 * rebuild every `Module` and `Declaration` on each read.
 */
export class Library {
	readonly library_json: LibraryJson;

	/**
	 * The route of this library's API docs in the site, without the app's base path, which
	 * `url_api` puts before a module's path. A site that documents several packages gives each
	 * its own, like `/docs/api/pkg`. Either `''` or starts with a `/`.
	 */
	readonly api_path: string;

	get pkg_json(): LibraryJson['pkg_json'] {
		return this.library_json.pkg_json;
	}

	get source_json(): LibraryJson['source_json'] {
		return this.library_json.source_json;
	}

	get name(): string {
		return this.pkg_json.name;
	}

	get repo_name(): string {
		return repo_name_parse(this.pkg_json.name);
	}

	#repo_url: Url | undefined;

	get repo_url(): Url {
		return (this.#repo_url ??= repo_url_parse(this.pkg_json.repository)!);
	}

	get owner_name(): string | null {
		return repo_url_github_owner(this.repo_url);
	}

	get homepage_url(): Url | null {
		return this.pkg_json.homepage ?? null;
	}

	/**
	 * `null` without a `homepage_url`. Without a `pkg_json.logo` it's the homepage's
	 * `favicon.png`.
	 */
	get logo_url(): Url | null {
		return url_logo(this.homepage_url, this.pkg_json.logo);
	}

	get logo_alt(): string {
		return this.pkg_json.logo_alt ?? `logo for ${this.repo_name}`;
	}

	/** Whether the package looks published, a guess that doesn't ask npm (`package_is_published`). */
	get published(): boolean {
		return package_is_published(this.pkg_json);
	}

	/** The package's page on npmjs.com, `null` when it isn't `published`. */
	get npm_url(): Url | null {
		return this.published ? url_npm_package(this.name) : null;
	}

	/** The repo's `CHANGELOG.md` as a GitHub-style url, `null` when the package isn't `published`. */
	get changelog_url(): Url | null {
		return this.published ? url_github_file(this.repo_url, 'CHANGELOG.md') : null;
	}

	#modules: Array<Module> | undefined;

	get modules(): Array<Module> {
		return (this.#modules ??= this.source_json.modules
			? this.source_json.modules.map((module_json) => new Module(this, module_json))
			: []);
	}

	#modules_sorted: Array<Module> | undefined;

	/** The modules sorted by path. */
	get modules_sorted(): Array<Module> {
		return (this.#modules_sorted ??= [...this.modules].sort((a, b) =>
			a.path.localeCompare(b.path)
		));
	}

	#declarations: Array<Declaration> | undefined;

	/** Every module's declarations, in module order, without default exports. */
	get declarations(): Array<Declaration> {
		return (this.#declarations ??= this.modules.flatMap((module) => module.declarations));
	}

	#module_by_path: Map<string, Module> | undefined;

	/**
	 * Keyed by the path relative to `src/lib` with the source extension, e.g.
	 * `library.svelte.ts`.
	 */
	get module_by_path(): Map<string, Module> {
		return (this.#module_by_path ??= new Map(this.modules.map((m) => [m.path, m])));
	}

	#declaration_by_name: Map<string, Declaration> | undefined;

	/** Keyed by name. When modules export the same name, the last module's declaration wins. */
	get declaration_by_name(): Map<string, Declaration> {
		return (this.#declaration_by_name ??= new Map(this.declarations.map((d) => [d.name, d])));
	}

	/**
	 * @param api_path - see the `api_path` property; normalized by `parse_library_api_path`. For
	 * a docs root like `/guide`, pass `/guide/api` and set the root in `docs_links_context`
	 * @throws Error if `pkg_json.repository` is missing or can't be parsed
	 */
	constructor(library_json: LibraryJson, api_path = LIBRARY_API_PATH_DEFAULT) {
		// `repo_url` is exposed non-null and several derived URLs depend on it, so
		// fail loud here rather than letting a missing/unparseable repository surface
		// as a downstream `null`.
		if (repo_url_parse(library_json.pkg_json.repository) === null) {
			throw Error(
				`failed to construct Library - pkg_json for "${
					library_json.pkg_json.name
				}" has no parseable \`repository\``
			);
		}
		this.library_json = library_json;
		this.api_path = parse_library_api_path(api_path);
	}

	/**
	 * The modules under a directory, nested ones included, sorted by path, or `null` if there
	 * are none.
	 *
	 * @param path - relative to `src/lib`, without a trailing slash
	 */
	lookup_directory_modules(path: string): Array<Module> | null {
		const prefix = path + '/';
		let result: Array<Module> | null = null;
		for (const m of this.modules_sorted) {
			if (m.path.startsWith(prefix)) {
				(result ??= []).push(m);
			}
		}
		return result;
	}

	/**
	 * The declaration that `DeclarationLink` links for a name. With a `module_path` it's in that
	 * module or it's `undefined`, and never one with the name elsewhere.
	 */
	lookup_declaration(name: string, module_path?: string): Declaration | undefined {
		return module_path === undefined
			? this.declaration_by_name.get(name)
			: this.module_by_path.get(module_path)?.get_declaration_by_name(name);
	}

	/**
	 * The declarations that match every whitespace-separated term of `query`, best matches
	 * first, or none for a blank query. A term matches a name, kind, or module path that
	 * contains it. Only when no declaration contains every term, a term's letters can be apart,
	 * in order, so `fro` finds `frag_one`.
	 */
	search_declarations(query: string): Array<Declaration> {
		return library_search_declarations(this.declarations, query);
	}
}

const library_search_declarations = (
	declarations: Array<Declaration>,
	query: string
): Array<Declaration> => {
	if (!query.trim()) return [];

	const terms = query.trim().toLowerCase().split(/\s+/);

	const results = declarations
		.map((declaration) => {
			let total_score = 0;
			let contains_terms = true;

			for (const term of terms) {
				const name_score = library_score_match(declaration.name, term);
				const kind_score = library_score_match(declaration.kind, term);
				const module_score = library_score_match(declaration.module_path, term);

				const term_best = Math.max(name_score, kind_score, module_score);

				if (term_best === 0) {
					return null;
				}

				total_score += term_best;
				if (term_best < SCORE_CONTAINS) contains_terms = false;
			}

			return { declaration, score: total_score, contains_terms };
		})
		.filter((r) => r !== null);

	// a short term's letters are in many unrelated names, so they count only as a last resort
	const containing = results.filter((r) => r.contains_terms);

	return (containing.length > 0 ? containing : results)
		.sort((a, b) => b.score - a.score || a.declaration.name.localeCompare(b.declaration.name))
		.map((r) => r.declaration);
};

/** The lowest score of a field that contains the term. */
const SCORE_CONTAINS = 60;

/**
 * Ranks an exact match over a prefix, a substring, and then letters in order. `0` is no
 * match.
 *
 * @param term - must be lowercase
 */
const library_score_match = (field_value: string, term: string): number => {
	const field_lower = field_value.toLowerCase();

	if (field_lower === term) return 100;
	if (field_lower.startsWith(term)) return 80;
	if (field_lower.includes(term)) return SCORE_CONTAINS;

	let term_idx = 0;
	for (const char of field_lower) {
		if (char === term[term_idx]) {
			term_idx++;
			if (term_idx === term.length) {
				return 40;
			}
		}
	}

	return 0;
};
