import type {
	ModuleJsonInput,
	ReExportJsonInput,
	ExternalReExportJsonInput
} from 'svelte-docinfo/types.js';
import { EMPTY_ARRAY } from '@fuzdev/fuz_util/array.ts';

import { Declaration } from './declaration.svelte.ts';
import type { Library } from './library.svelte.ts';
import { url_github_file } from '@fuzdev/fuz_util/package_helpers.ts';

/**
 * Groups entries by a string key, with groups sorted by key. Entries within
 * each group keep their input order.
 */
const group_sorted = <T>(
	entries: Array<T>,
	get_key: (entry: T) => string
): Map<string, Array<T>> => {
	const by_key: Map<string, Array<T>> = new Map();
	for (const entry of entries) {
		const key = get_key(entry);
		let group = by_key.get(key);
		if (!group) {
			group = [];
			by_key.set(key, group);
		}
		group.push(entry);
	}
	return new Map([...by_key].sort(([a], [b]) => a.localeCompare(b)));
};

/**
 * A module of a `Library`: svelte-docinfo's `ModuleJson` with its docs and source urls, and
 * its `Declaration` instances.
 *
 * The computed properties are plain getters and not `$derived`, for the reason `Library`
 * gives.
 *
 * @see [svelte-docinfo](https://github.com/fuzdev/svelte-docinfo), whose types document the
 * fields
 */
export class Module {
	readonly library: Library = $state.raw()!;
	/** Typed as svelte-docinfo's input shape, for the reason `Declaration.declaration_json` gives. */
	readonly module_json: ModuleJsonInput = $state.raw()!;

	/** The path relative to `src/lib` with the source extension, e.g. `helpers/foo.ts`. */
	get path(): string {
		return this.module_json.path;
	}

	get path_import(): string {
		return './' + this.path;
	}

	/**
	 * Prose of the `@module` comment, tag lines removed. Absent for a tag-only
	 * comment, whose tags still populate the doc fields below.
	 */
	get module_comment(): string | undefined {
		return this.module_json.moduleComment;
	}

	/** The text of the module comment's `@deprecated`, `''` for a bare tag. */
	get deprecated_message(): string | undefined {
		return this.module_json.deprecatedMessage;
	}

	/** The text of the module comment's `@internal`, `''` for a bare tag. */
	get internal_message(): string | undefined {
		return this.module_json.internalMessage;
	}

	get since(): string | undefined {
		return this.module_json.since;
	}

	get examples(): NonNullable<ModuleJsonInput['examples']> {
		return this.module_json.examples ?? EMPTY_ARRAY;
	}

	get see_also(): NonNullable<ModuleJsonInput['seeAlso']> {
		return this.module_json.seeAlso ?? EMPTY_ARRAY;
	}

	get is_deprecated(): boolean {
		return this.deprecated_message !== undefined;
	}

	get is_internal(): boolean {
		return this.internal_message !== undefined;
	}

	#declarations: Array<Declaration> | undefined;

	/** The module's exported declarations, without a default export. */
	get declarations(): Array<Declaration> {
		return (this.#declarations ??= (this.module_json.declarations ?? [])
			.filter((declaration_json) => declaration_json.name !== 'default')
			.map((declaration_json) => new Declaration(this, declaration_json)));
	}

	/** The path of this module in the site's own API docs, without the app's base path. */
	get url_api(): string {
		return `${this.library.api_path}/${this.path}`;
	}

	/**
	 * The url of this module in the library's own deployed docs, taken to be at `/docs/api`
	 * whatever the `api_path`. `undefined` without a `homepage_url`.
	 */
	get url_api_full(): string | undefined {
		const { homepage_url } = this.library;
		return homepage_url ? `${homepage_url.replace(/\/$/, '')}/docs/api/${this.path}` : undefined;
	}

	get url_github(): string | undefined {
		const { repo_url } = this.library;
		return repo_url ? url_github_file(repo_url, `src/lib/${this.path}`) : undefined;
	}

	get has_declarations(): boolean {
		return this.declarations.length > 0;
	}

	/** Whether the module comment has prose or a tag with a field here, such as a lone `@see`. */
	get has_module_doc(): boolean {
		return (
			!!this.module_comment ||
			this.is_deprecated ||
			this.is_internal ||
			!!this.since ||
			this.examples.length > 0 ||
			this.see_also.length > 0
		);
	}

	/** Modules this imports (paths relative to src/lib). */
	get dependencies(): NonNullable<ModuleJsonInput['dependencies']> {
		return this.module_json.dependencies ?? EMPTY_ARRAY;
	}

	/** Modules that import this (paths relative to src/lib). */
	get dependents(): NonNullable<ModuleJsonInput['dependents']> {
		return this.module_json.dependents ?? EMPTY_ARRAY;
	}

	get has_dependencies(): boolean {
		return this.dependencies.length > 0;
	}

	get has_dependents(): boolean {
		return this.dependents.length > 0;
	}

	/**
	 * Same-name re-exports of the project's declarations, sorted by name then module.
	 * svelte-docinfo's `ReExportJson` defines which ones are listed.
	 */
	get re_exports(): NonNullable<ModuleJsonInput['reExports']> {
		return this.module_json.reExports ?? EMPTY_ARRAY;
	}

	get has_re_exports(): boolean {
		return this.re_exports.length > 0;
	}

	/**
	 * The modules this re-exports whole with `export *`, by path relative to `src/lib`, in
	 * source order. The names they bring aren't in `declarations` or `re_exports`.
	 */
	get star_exports(): NonNullable<ModuleJsonInput['starExports']> {
		return this.module_json.starExports ?? EMPTY_ARRAY;
	}

	get has_star_exports(): boolean {
		return this.star_exports.length > 0;
	}

	#re_exports_by_module: Map<string, Array<ReExportJsonInput>> | undefined;

	/** `re_exports` grouped by module path, the groups sorted by path and the entries by name. */
	get re_exports_by_module(): Map<string, Array<ReExportJsonInput>> {
		return (this.#re_exports_by_module ??= group_sorted(this.re_exports, (entry) => entry.module));
	}

	/**
	 * Re-exports whose immediate target is an external package
	 * (`ModuleJson.externalReExports`) — `export {x} from 'pkg'` and
	 * `export * as ns from 'pkg'` forms, sorted by name then specifier.
	 */
	get external_re_exports(): NonNullable<ModuleJsonInput['externalReExports']> {
		return this.module_json.externalReExports ?? EMPTY_ARRAY;
	}

	get has_external_re_exports(): boolean {
		return this.external_re_exports.length > 0;
	}

	#external_re_exports_by_specifier: Map<string, Array<ExternalReExportJsonInput>> | undefined;

	/**
	 * `external_re_exports` grouped by package specifier, the groups sorted by specifier and
	 * the entries by name.
	 */
	get external_re_exports_by_specifier(): Map<string, Array<ExternalReExportJsonInput>> {
		return (this.#external_re_exports_by_specifier ??= group_sorted(
			this.external_re_exports,
			(entry) => entry.specifier
		));
	}

	/**
	 * External packages fully re-exported via `export * from 'pkg'`
	 * (`ModuleJson.externalStarExports`), in source order. The projected
	 * names are unknown — the package isn't analyzed.
	 */
	get external_star_exports(): NonNullable<ModuleJsonInput['externalStarExports']> {
		return this.module_json.externalStarExports ?? EMPTY_ARRAY;
	}

	get has_external_star_exports(): boolean {
		return this.external_star_exports.length > 0;
	}

	/**
	 * Whether `re_exports`, `star_exports`, `external_re_exports`, or `external_star_exports`
	 * has an entry. A renamed re-export of one of the project's declarations doesn't count.
	 */
	get has_any_re_exports(): boolean {
		return (
			this.has_re_exports ||
			this.has_star_exports ||
			this.has_external_re_exports ||
			this.has_external_star_exports
		);
	}

	constructor(library: Library, module_json: ModuleJsonInput) {
		this.library = library;
		this.module_json = module_json;
	}

	get_declaration_by_name(name: string): Declaration | undefined {
		return this.declarations.find((d) => d.name === name);
	}
}
