/**
 * The vocabulary that sorts a component's CSS custom properties by role for
 * its API docs: a design system's theme tokens and shared style hooks apart
 * from the names that are the component's own.
 *
 * svelte-docinfo infers a styling hook from the facts of a read (a `var()`
 * fallback, an `@property` registration), which can't tell a global hook read
 * with a fallback (`var(--shadow_color, …)`) from the component's own, nor see
 * a component's own name read bare as a contract. The name's vocabulary can:
 * a name the design system defines is its, and every other name the component
 * reads is the component's own.
 *
 * @module
 */

import { default_variables } from '@fuzdev/fuz_css/variables.ts';
import { style_hooks } from '@fuzdev/fuz_css/style_hooks.ts';
import type { ComponentCssPropertyJsonInput } from 'svelte-docinfo/types.js';
import { groupCssCustomProperties } from 'svelte-docinfo/declaration-helpers.js';

import { create_context } from './context_helpers.ts';

/**
 * What a design system defines a custom property as: a `token`, a theme
 * value a component reads, or a `shared_hook`, a contextual property any
 * component reading it lets a consumer retune.
 */
export type CssVocabularyKind = 'token' | 'shared_hook';

/**
 * Classifies a custom property by name, `--` included, returning `null` for
 * a name the design system doesn't define, which is then the component's own.
 */
export type CssVocabulary = (name: string) => CssVocabularyKind | null;

/**
 * Builds a `CssVocabulary` over sets of names, `--` included; a name in both
 * reads as a shared hook.
 *
 * @param tokens - the design system's theme token names
 * @param shared_hooks - its shared style hook names
 */
export const create_css_vocabulary = (
	tokens: Iterable<string>,
	shared_hooks: Iterable<string>
): CssVocabulary => {
	const token_names = new Set(tokens);
	const shared_hook_names = new Set(shared_hooks);
	return (name) =>
		shared_hook_names.has(name) ? 'shared_hook' : token_names.has(name) ? 'token' : null;
};

/**
 * fuz_css's vocabulary: its `default_variables` are the tokens and its
 * `style_hooks` the shared hooks.
 */
export const css_vocabulary_fuz_css: CssVocabulary = create_css_vocabulary(
	default_variables.map((variable) => '--' + variable.name),
	style_hooks.map((hook) => '--' + hook.name)
);

/**
 * The vocabulary `DeclarationDetail` and `DocsLink` sort custom properties
 * by, fuz_css's when unset. Set a design system's own with
 * `create_css_vocabulary`, or `null` for none, which leaves svelte-docinfo's
 * inference from the reads (`groupCssCustomProperties`).
 */
export const css_vocabulary_context = create_context<CssVocabulary | null>(
	() => css_vocabulary_fuz_css
);

/** A component's CSS custom properties split by role (`to_css_custom_property_roles`). */
export interface CssCustomPropertyRoles<T extends ComponentCssPropertyJsonInput> {
	/**
	 * The component's styling API: the documented entries, and the
	 * undocumented ones inferred as hooks, each rendered as a row.
	 */
	hooks: Array<T>;
	/** The undocumented shared hooks the component reads and doesn't set. */
	shared_hooks: Array<T>;
	/**
	 * The undocumented entries the component sets itself: its own plumbing,
	 * or a hook with a default only a value on the same element overrides.
	 */
	local: Array<T>;
	/** The undocumented theme tokens the component reads and doesn't set. */
	tokens: Array<T>;
	/** The rest: own names that aren't hooks, and every read with no vocabulary to sort it. */
	reads: Array<T>;
}

/**
 * Splits a component's CSS custom properties by role, each entry in exactly
 * one group and each group in the list's order. A documented entry is a hook
 * on the author's word, and an undocumented one the component sets is local.
 * Of the rest, the vocabulary's names are tokens or shared hooks, and the
 * component's own names are hooks unless every read of one sits inside
 * another read's fallback or an `@property` rule registers it
 * `inherits: false`, whether or not a read carries a fallback: the bare read
 * of an own name is a contract the facts of the read miss. With no
 * vocabulary it's svelte-docinfo's split (`groupCssCustomProperties`),
 * inferring hooks from fallbacks and registrations alone.
 *
 * @param properties - `ComponentDeclarationJson.cssCustomProperties`
 * @param vocabulary - what sorts the names, or `null` for none
 */
export const to_css_custom_property_roles = <T extends ComponentCssPropertyJsonInput>(
	properties: ReadonlyArray<T>,
	vocabulary: CssVocabulary | null
): CssCustomPropertyRoles<T> => {
	if (!vocabulary) {
		const { hooks, local, reads } = groupCssCustomProperties(properties);
		return { hooks, shared_hooks: [], local, tokens: [], reads };
	}
	const roles: CssCustomPropertyRoles<T> = {
		hooks: [],
		shared_hooks: [],
		local: [],
		tokens: [],
		reads: []
	};
	for (const property of properties) {
		if (property.documented) {
			roles.hooks.push(property);
			continue;
		}
		if (property.setLocally) {
			roles.local.push(property);
			continue;
		}
		const kind = vocabulary(property.name);
		if (kind === 'token') roles.tokens.push(property);
		else if (kind === 'shared_hook') roles.shared_hooks.push(property);
		else if (!property.nestedInFallback && !property.notInherited) roles.hooks.push(property);
		else roles.reads.push(property);
	}
	return roles;
};
