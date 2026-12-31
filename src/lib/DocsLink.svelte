<!--
@component

Links a reference to the API docs of the library in `library_context`, which it requires, as
inline code in doc comments does. The reference can be, in the order tried:

- a declaration's name
- a module's path relative to `src/lib`, with the source extension
- a declaration's field, as `Name.field` or `Name.method()`, if `Declaration.has_field`
  finds it

Any other reference renders as `<code>`.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes, SvelteHTMLElements } from 'svelte/elements';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';

	import ModuleLink from './ModuleLink.svelte';
	import DeclarationLink from './DeclarationLink.svelte';
	import { library_context } from './library.svelte.ts';
	import type { Declaration } from './declaration.svelte.ts';
	import type { Module } from './module.svelte.ts';
	import { to_declaration_field_fragment } from './declaration_detail.ts';
	import { css_vocabulary_context } from './css_vocabulary.ts';

	const {
		reference,
		hash,
		display_text,
		a_attrs,
		code_attrs,
		children: children_prop,
		...rest
	}: // generic element attrs, the common denominator of the rendered roots - assignable to the anchor rest of `DeclarationLink`/`ModuleLink` and exact for `<code>`
		OmitStrict<HTMLAttributes<HTMLElement>, 'children'> & {
			reference: string;
			/**
			 * URL fragment, with or without the `#`: appended to a module's link, and replacing a
			 * declaration's own (see `DeclarationLink`). Ignored for a field.
			 */
			hash?: string;
			display_text?: string | null;
			/** Anchor attributes, applied only when the reference resolves to a link. */
			a_attrs?: SvelteHTMLElements['a'];
			/** Code attributes, applied only to the fallback `<code>` when the reference doesn't resolve. */
			code_attrs?: SvelteHTMLElements['code'];
			/**
			 * Gets a declaration and its module, a module alone, or for a field the declaration
			 * alone. Both are `undefined` when the reference doesn't resolve.
			 */
			children?: Snippet<[declaration: Declaration | undefined, module: Module | undefined]>;
		} = $props();

	const get_library = library_context.get(
		'`DocsLink` requires `library_context`; set it in your docs layout'
	);
	const css_vocabulary = css_vocabulary_context.get();
	const library = $derived(get_library());

	const declaration = $derived(library.declaration_by_name.get(reference));
	const module = $derived(declaration ? declaration.module : library.module_by_path.get(reference));

	// Only a field the docs always render an anchor for links, so the link never
	// lands nowhere.
	const field_reference = $derived.by(() => {
		if (declaration || module) return undefined;
		const dot = reference.indexOf('.');
		if (dot <= 0) return undefined;
		const owner = library.declaration_by_name.get(reference.slice(0, dot));
		if (!owner) return undefined;
		const field = reference.slice(dot + 1).replace(/\(\)$/, '');
		return owner.has_field(field, css_vocabulary) &&
			to_declaration_field_fragment(owner.name, field)
			? { owner, field }
			: undefined;
	});
</script>

{#if field_reference}
	<DeclarationLink
		{...rest}
		{...a_attrs}
		name={field_reference.owner.name}
		field={field_reference.field}
	>
		{#if children_prop}
			{@render children_prop(field_reference.owner, undefined)}
		{:else}
			{display_text ?? reference}
		{/if}
	</DeclarationLink>
{:else if declaration}
	<DeclarationLink {...rest} {...a_attrs} name={reference} {hash}>
		{@render children()}
	</DeclarationLink>
{:else if module}
	<ModuleLink {...rest} {...a_attrs} module_path={module.path} {hash}>
		{@render children()}
	</ModuleLink>
{:else}
	<code {...rest} {...code_attrs}>{@render children()}</code>
{/if}

{#snippet children()}
	{#if children_prop}
		{@render children_prop(declaration, module)}
	{:else}
		{display_text ?? reference}
	{/if}
{/snippet}
