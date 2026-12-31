<!--
@component

Links to a declaration's API docs in the library of `library_context`, which it requires.
When that library has no declaration of that name, it renders its content with no link.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { ensure_start } from '@fuzdev/fuz_util/string.ts';

	import { library_context } from './library.svelte.ts';
	import { contextmenu_attachment } from './contextmenu_state.svelte.ts';
	import { create_declaration_contextmenu } from './declaration_contextmenu.ts';

	const {
		name,
		module_path,
		field,
		hash,
		full = false,
		children,
		class: class_prop = 'chip',
		...rest
	}: SvelteHTMLElements['a'] & {
		name: string;
		/**
		 * The declaration's `Declaration.module_path`, e.g. `helpers/foo.ts`, for a name that
		 * several modules declare. A module that re-exports it under the same name may not
		 * resolve. Without this, the last one in the library wins.
		 */
		module_path?: string;
		/**
		 * A field of the declaration to link to: a member, prop, or CSS custom property by name
		 * (`toggle`), or a parameter of one by dotted path (`constructor.options`). It isn't
		 * checked to exist.
		 */
		field?: string;
		/**
		 * URL fragment, with or without the `#`, replacing the declaration's own
		 * (its name). Wins over `field`.
		 */
		hash?: string;
		/**
		 * Links to the library's own deployed docs (`url_api_full`) instead of a path in this
		 * site (`url_api`), for a page that shows a library whose docs are on another site.
		 * Without a `homepage_url`, the link is to this site anyway.
		 */
		full?: boolean;
		/** Defaults to `chip`, which a `class` replaces, so `''` gives a plain link. */
		class?: SvelteHTMLElements['a']['class'];
	} = $props();

	const get_library = library_context.get(
		'`DeclarationLink` requires `library_context`; set it in your docs layout'
	);
	const library = $derived(get_library());

	const declaration = $derived(
		module_path === undefined
			? library.declaration_by_name.get(name)
			: library.module_by_path.get(module_path)?.get_declaration_by_name(name)
	);

	const url_api = $derived(
		(full && declaration?.url_api_full) || (declaration && resolve(declaration.url_api as any))
	);

	// the declaration's url already ends in its own fragment, which a `hash`
	// replaces and a `field` extends
	const href = $derived(
		!url_api
			? url_api
			: hash
				? url_api.replace(/#.*$/, '') + ensure_start(hash, '#')
				: field
					? url_api + '.' + field
					: url_api
	);

	const contextmenu_entries = $derived(
		declaration ? create_declaration_contextmenu(declaration) : undefined
	);
</script>

{#if declaration}
	<!-- TODO maybe colors per declaration.kind? -->
	<!-- eslint-disable svelte/no-navigation-without-resolve -->
	<a
		{...rest}
		class={['declaration-link', class_prop]}
		{href}
		{@attach contextmenu_attachment(contextmenu_entries)}
	>
		{#if children}
			{@render children()}
		{:else}
			{name}
		{/if}
	</a>
{:else}
	<!-- Fallback to plain text if not found -->
	{#if children}
		{@render children()}
	{:else}
		{name}
	{/if}
{/if}
