/**
 * Sorts a component's CSS custom properties by role for its API docs, so a design system's theme
 * tokens and shared style hooks are apart from the component's own names.
 *
 * How a property is read can't tell the two apart: a design system's hook and a component's own
 * can both be read with a fallback. The name can, given the design system's vocabulary.
 *
 * @module
 */

import { default_variables } from '@fuzdev/fuz_css/variables.ts';
import { style_hooks } from '@fuzdev/fuz_css/style_hooks.ts';
import type { ComponentCssPropertyJsonInput } from 'svelte-docinfo/types.js';
import { groupCssCustomProperties } from 'svelte-docinfo/declaration-helpers.js';

import { create_context } from './context_helpers.ts';

/**
 * What a design system defines a custom property as. A `token` is a theme value. A
 * `shared_hook` is set on an element, to retune whatever reads it there.
 */
export type CssVocabularyKind = 'token' | 'shared_hook';

/**
 * Classifies a custom property by name, `--` included, returning `null` for
 * a name the design system doesn't define, which is then the component's own.
 */
export type CssVocabulary = (name: string) => CssVocabularyKind | null;

/**
 * Builds a `CssVocabulary` from names, `--` included. A name in both lists is a shared hook.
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
 * The vocabulary the API docs sort custom properties by, fuz_css's by default. Set another
 * design system's (see `create_css_vocabulary`), or `null` for none, which leaves the sorting to
 * svelte-docinfo's `groupCssCustomProperties`.
 */
export const css_vocabulary_context = create_context<CssVocabulary | null>(
	() => css_vocabulary_fuz_css
);

/** A component's CSS custom properties split by role (`to_css_custom_property_roles`). */
export interface CssCustomPropertyRoles<T extends ComponentCssPropertyJsonInput> {
	/** The component's styling API: the documented entries, and the ones inferred as hooks. */
	hooks: Array<T>;
	/** The undocumented shared hooks the component reads and doesn't set. */
	shared_hooks: Array<T>;
	/**
	 * The undocumented entries the component sets itself, which a value from an ancestor may not
	 * reach.
	 */
	local: Array<T>;
	/** The undocumented theme tokens the component reads and doesn't set. */
	tokens: Array<T>;
	/**
	 * The rest: own names that aren't hooks, or with no vocabulary, the reads svelte-docinfo
	 * doesn't infer as hooks.
	 */
	reads: Array<T>;
}

/**
 * Splits a component's CSS custom properties by role. Each entry is in one group, and each group
 * keeps the order of `properties`.
 *
 * A documented entry is a hook. An undocumented one that the component sets is local. Of the
 * rest, the names in the vocabulary are tokens or shared hooks. The others are the component's
 * own, and are hooks with two exceptions: a name read only inside the fallback of another read,
 * and one registered with `inherits: false`.
 *
 * With no vocabulary, the split is that of svelte-docinfo's `groupCssCustomProperties`.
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
