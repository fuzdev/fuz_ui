import type {
	DeclarationJson,
	DeclarationJsonInput,
	MemberJsonInput,
	ParameterJsonInput,
	ComponentPropJsonInput,
	ComponentCssPropertyJsonInput,
	OverloadJsonInput,
	Reactivity,
	ReturnPredicateJsonInput,
	TypeJson
} from 'svelte-docinfo/types.js';
import { generateImport, getDisplayName } from 'svelte-docinfo/declaration-helpers.js';
import { EMPTY_ARRAY } from '@fuzdev/fuz_util/array.ts';

import type { Module } from './module.svelte.ts';
import {
	to_css_custom_property_roles,
	type CssCustomPropertyRoles,
	type CssVocabulary
} from './css_vocabulary.ts';
import { url_github_file } from '@fuzdev/fuz_util/package_helpers.ts';

type DeclarationFieldKey = DeclarationJsonInput extends infer D
	? D extends unknown
		? keyof D
		: never
	: never;
type DeclarationField<K extends DeclarationFieldKey> = DeclarationJsonInput extends infer D
	? D extends unknown
		? K extends keyof D
			? Exclude<D[K], undefined>
			: never
		: never
	: never;
/** Reads a field that only some kinds of declaration have, `undefined` on the others. */
const field = <K extends DeclarationFieldKey>(
	decl: DeclarationJsonInput,
	key: K
): DeclarationField<K> | undefined =>
	(decl as Record<string, unknown>)[key] as DeclarationField<K> | undefined;

/**
 * An exported declaration of a `Module`: svelte-docinfo's `DeclarationJson` with its docs
 * and source urls. A getter for a field that the declaration's `kind` doesn't have returns
 * `undefined`.
 *
 * The computed properties are plain getters and not `$derived`, for the reason `Library`
 * gives.
 *
 * @see [svelte-docinfo](https://github.com/fuzdev/svelte-docinfo), whose types document the
 * fields
 * @see `DeclarationDetail.svelte`, which renders one
 */
export class Declaration {
	readonly module: Module = $state.raw()!;
	/**
	 * Typed as svelte-docinfo's input shape because `virtual:svelte-docinfo` leaves out empty
	 * arrays and `false`, so a field with a default can be `undefined`.
	 */
	readonly declaration_json: DeclarationJsonInput = $state.raw()!;

	get library(): Module['library'] {
		return this.module.library;
	}

	/**
	 * The path of the module that declares this, relative to `src/lib`. For a renamed
	 * re-export (`alias_of`) that's the re-exporting module, and for a same-name one the
	 * original (`also_exported_from` has the others).
	 */
	get module_path(): string {
		return this.module.path;
	}

	get name(): string {
		return this.declaration_json.name;
	}

	get kind(): DeclarationJsonInput['kind'] {
		return this.declaration_json.kind;
	}

	/** The line of source on GitHub, `undefined` when the analysis has no line. */
	get url_github(): string | undefined {
		return this.library.repo_url && this.declaration_json.sourceLine
			? url_github_file(
					this.library.repo_url,
					`src/lib/${this.module_path}`,
					this.declaration_json.sourceLine
				)
			: undefined;
	}

	/** The path of this declaration in the site's own API docs, without the app's base path. */
	get url_api(): string {
		return `/docs/api${this.library.url_prefix}/${this.module_path}#${this.name}`;
	}

	#import_statement: string | undefined;

	/** An import of this declaration from its package, e.g. `import {a} from 'pkg/a.ts';`. */
	get import_statement(): string {
		// `generateImport` reads only `name`/`kind`/`mergedValue`/path, none of
		// the defaulted arrays, and treats an absent `mergedValue` as the stripped
		// `false`, so asserting the parsed shape here is sound.
		return (this.#import_statement ??= generateImport(
			this.declaration_json as DeclarationJson,
			this.module_path,
			this.library.pkg_json.name,
			{
				specifier: exports_source_extension(this.library.pkg_json.exports, this.module_path)
					? 'source'
					: 'dist'
			}
		));
	}

	/**
	 * The url of this declaration in the library's own deployed docs, `undefined` without a
	 * `homepage_url`.
	 */
	get url_api_full(): string | undefined {
		return this.library.homepage_url
			? `${this.library.homepage_url.replace(/\/$/, '')}/docs/api/${this.module_path}#${this.name}`
			: undefined;
	}

	#display_name: string | undefined;

	/** The name with its type parameters, e.g. `Foo<T extends string = 'a'>`. */
	get display_name(): string {
		// `getDisplayName` reads `genericParams` unguarded, so feed it the defaulted
		// value rather than the raw (possibly-absent) input field.
		return (this.#display_name ??= getDisplayName({
			...this.declaration_json,
			genericParams: this.declaration_json.genericParams ?? []
		} as DeclarationJson));
	}

	get type_signature(): string | undefined {
		return this.declaration_json.typeSignature;
	}

	/**
	 * Structured type tree beside `type_signature`, absent when the flat string
	 * is the whole story. Present on `variable` and `type` kinds only.
	 */
	get type_info(): TypeJson | undefined {
		return field(this.declaration_json, 'typeInfo');
	}

	/**
	 * `type_info` for rendering at the declaration itself. The tree of a union or
	 * intersection alias carries the alias's name at its root, and `typeJsonToTokens` renders
	 * that name alone. That suits `A` inside another type, but at `A`'s own declaration it
	 * says nothing, so this drops the root's name.
	 */
	get type_info_expanded(): TypeJson | undefined {
		const type_info = this.type_info;
		if (
			type_info &&
			(type_info.kind === 'union' || type_info.kind === 'intersection') &&
			type_info.alias === this.name
		) {
			return { ...type_info, alias: undefined };
		}
		return type_info;
	}

	/**
	 * The text of the `@default` tag. Present on `variable` kind only: parameters, props, and
	 * members carry their own.
	 */
	get default_value(): string | undefined {
		return field(this.declaration_json, 'defaultValue');
	}

	get doc_comment(): string | undefined {
		return this.declaration_json.docComment;
	}

	get deprecated_message(): string | undefined {
		return this.declaration_json.deprecatedMessage;
	}

	get parameters(): Array<ParameterJsonInput> | undefined {
		return field(this.declaration_json, 'parameters');
	}

	get props(): Array<ComponentPropJsonInput> | undefined {
		return field(this.declaration_json, 'props');
	}

	get return_type(): string | undefined {
		return field(this.declaration_json, 'returnType');
	}

	/**
	 * Structured return type beside `return_type`, absent when the flat string
	 * is the whole story. Present on `function` kind only.
	 */
	get return_type_info(): TypeJson | undefined {
		return field(this.declaration_json, 'returnTypeInfo');
	}

	/**
	 * A function's type predicate or assertion, which `return_type` (the
	 * checker's `boolean` or `void`) can't show.
	 */
	get return_predicate(): ReturnPredicateJsonInput | undefined {
		return field(this.declaration_json, 'returnPredicate');
	}

	/** The type of a function's declared `this` parameter, which `parameters` leaves out. */
	get this_type(): string | undefined {
		return field(this.declaration_json, 'thisType');
	}

	get this_type_info(): TypeJson | undefined {
		return field(this.declaration_json, 'thisTypeInfo');
	}

	get return_description(): string | undefined {
		return field(this.declaration_json, 'returnDescription');
	}

	get generic_params(): NonNullable<DeclarationJsonInput['genericParams']> {
		return this.declaration_json.genericParams ?? EMPTY_ARRAY;
	}

	get extends_types(): Array<string> | undefined {
		return field(this.declaration_json, 'extends');
	}

	get implements_types(): Array<string> | undefined {
		return field(this.declaration_json, 'implements');
	}

	/** The structured form of each `extends_types` entry, at the same index. */
	get extends_types_info(): Array<TypeJson> | undefined {
		return field(this.declaration_json, 'extendsInfo');
	}

	/** The structured form of each `implements_types` entry, as `extends_types_info` is. */
	get implements_types_info(): Array<TypeJson> | undefined {
		return field(this.declaration_json, 'implementsInfo');
	}

	get throws(): NonNullable<DeclarationJsonInput['throws']> {
		return this.declaration_json.throws ?? EMPTY_ARRAY;
	}

	get since(): string | undefined {
		return this.declaration_json.since;
	}

	get examples(): NonNullable<DeclarationJsonInput['examples']> {
		return this.declaration_json.examples ?? EMPTY_ARRAY;
	}

	get see_also(): NonNullable<DeclarationJsonInput['seeAlso']> {
		return this.declaration_json.seeAlso ?? EMPTY_ARRAY;
	}

	/**
	 * Nested members for classes, interfaces, types, and enums.
	 */
	get members(): Array<MemberJsonInput> | undefined {
		return field(this.declaration_json, 'members');
	}

	/**
	 * The external types whose props or members aren't listed, like the attribute types a
	 * component forwards. On `interface` and `class` kinds, those their heritage reaches.
	 * Present on `component`, `type`, `interface`, and `class` kinds.
	 */
	get external_types(): Array<string> | undefined {
		return field(this.declaration_json, 'externalTypes');
	}

	/**
	 * Whether the name is also exported as a value, like `const Foo = object({...})` beside
	 * `type Foo = Infer<typeof Foo>`, where only the type is documented. Present on `type`
	 * and `interface` kinds.
	 */
	get merged_value(): boolean | undefined {
		return field(this.declaration_json, 'mergedValue');
	}

	/**
	 * The CSS custom properties the component's styles read through `var()`, preceded by
	 * those its doc comment lists with `@cssprop` (`documented`), whether or not the styles
	 * read them. A documented entry has the tag's `default` beside the style's `fallback`.
	 * Most entries are design tokens; `to_css_custom_property_roles` splits the list by role.
	 * Present on `component` kind only.
	 */
	get css_custom_properties(): Array<ComponentCssPropertyJsonInput> | undefined {
		return field(this.declaration_json, 'cssCustomProperties');
	}

	/**
	 * The component's custom properties split by role (`to_css_custom_property_roles`),
	 * each entry in exactly one group; all empty on a declaration with none.
	 *
	 * @param vocabulary - what sorts the names, usually `css_vocabulary_context`'s
	 */
	to_css_custom_property_roles(
		vocabulary: CssVocabulary | null
	): CssCustomPropertyRoles<ComponentCssPropertyJsonInput> {
		return to_css_custom_property_roles(this.css_custom_properties ?? EMPTY_ARRAY, vocabulary);
	}

	/**
	 * Whether a component accepts children via props or template usage.
	 * Present on `component` kind only.
	 */
	get accepts_children(): boolean | undefined {
		return field(this.declaration_json, 'acceptsChildren');
	}

	/** A function's public signatures, when it has more than one. Present on `function` kind only. */
	get overloads(): Array<OverloadJsonInput> | undefined {
		return field(this.declaration_json, 'overloads');
	}

	/** The original name and module of a renamed re-export. */
	get alias_of(): DeclarationJsonInput['aliasOf'] {
		return this.declaration_json.aliasOf;
	}

	/**
	 * The other modules that export this under the same name, by path relative to `src/lib`.
	 * Absent when there are none. `Module.re_exports` is the same relation from their side.
	 */
	get also_exported_from(): DeclarationJsonInput['alsoExportedFrom'] {
		return this.declaration_json.alsoExportedFrom;
	}

	/**
	 * Descriptions from `@mutates` tags, keyed by the target as the tag names it: usually a
	 * parameter, but also a path like `this.foo`.
	 */
	get mutates(): DeclarationJsonInput['mutates'] {
		return this.declaration_json.mutates;
	}

	/**
	 * Internal-API marker from the `@internal` tag. Presence means the tag was
	 * written; an empty string is a bare tag with no trailing prose. A marker,
	 * not an exclusion — the declaration stays documented.
	 */
	get internal_message(): string | undefined {
		return this.declaration_json.internalMessage;
	}

	/**
	 * Svelte reactivity flavor (`$state`, `$state.raw`, `$derived`, `$derived.by`)
	 * when this variable is initialized with a value-producing rune.
	 * Present on `variable` kind only.
	 */
	get reactivity(): Reactivity | undefined {
		return field(this.declaration_json, 'reactivity');
	}

	/**
	 * Whether `name` is one of this declaration's members, props, or styling hooks (the
	 * `hooks` of `to_css_custom_property_roles`). `DeclarationDetail` renders each of those
	 * under a `Declaration.field` anchor, unless `to_declaration_field_fragment` rejects the
	 * name. It lists any other custom property without an anchor.
	 *
	 * @param vocabulary - what sorts custom property names, as `DeclarationDetail` sorts them
	 */
	has_field(name: string, vocabulary: CssVocabulary | null): boolean {
		return !!(
			this.members?.some((member) => member.name === name) ||
			this.props?.some((prop) => prop.name === name) ||
			(name.startsWith('--') &&
				this.to_css_custom_property_roles(vocabulary).hooks.some(
					(css_property) => css_property.name === name
				))
		);
	}

	get has_examples(): boolean {
		return this.examples.length > 0;
	}

	// presence, not truthiness — a bare `@deprecated` (no message text) arrives as `''`
	get is_deprecated(): boolean {
		return this.deprecated_message !== undefined;
	}

	// presence, not truthiness — a bare `@internal` (no message text) arrives as `''`
	get is_internal(): boolean {
		return this.internal_message !== undefined;
	}

	get has_documentation(): boolean {
		return !!this.doc_comment;
	}

	get has_parameters(): boolean {
		const { parameters } = this;
		return !!(parameters && parameters.length > 0);
	}

	get has_props(): boolean {
		const { props } = this;
		return !!(props && props.length > 0);
	}

	get has_generics(): boolean {
		return this.generic_params.length > 0;
	}

	constructor(module: Module, declaration_json: DeclarationJsonInput) {
		this.module = module;
		this.declaration_json = declaration_json;
	}
}

/**
 * Whether a package's `exports` map a module's own extension (`"./*.ts"` for `foo.ts`), so
 * an import can name the source file.
 */
const exports_source_extension = (exports: unknown, module_path: string): boolean => {
	const extension = /\.[^./]+$/.exec(module_path)?.[0];
	if (extension === undefined || typeof exports !== 'object' || exports === null) return false;
	// a `null` entry blocks the subpath
	return (exports as Record<string, unknown>)[`./*${extension}`] != null;
};
