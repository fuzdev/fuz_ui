<!--
@component

Links to a module's API docs in the library of `library_context`, which it requires. When
that library has no module at that path, it renders its content with no link.
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { ensure_start } from '@fuzdev/fuz_util/string.ts';

	import { library_context } from './library.svelte.ts';
	import { contextmenu_attachment } from './contextmenu_state.svelte.ts';
	import { create_module_contextmenu } from './module_contextmenu.ts';

	const {
		module_path,
		hash,
		full = false,
		children,
		class: class_prop = 'chip',
		...rest
	}: SvelteHTMLElements['a'] & {
		/** The module's `Module.path`, e.g. `helpers/foo.ts`. */
		module_path: string; // TODO maybe rename?
		/** URL fragment to append, with or without the `#`. */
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
		'`ModuleLink` requires `library_context`; set it in your docs layout'
	);
	const library = $derived(get_library());

	const module = $derived(library.module_by_path.get(module_path));

	const url_api = $derived(
		(full && module?.url_api_full) || (module && resolve(module.url_api as any))
	);

	const color_class = $derived(module_path.endsWith('.svelte') ? 'palette_h' : '');

	const contextmenu_entries = $derived(module ? create_module_contextmenu(module) : undefined);
</script>

{#if module}
	<!-- eslint-disable svelte/no-navigation-without-resolve -->
	<a
		{...rest}
		class={['module-link', class_prop, color_class]}
		href={url_api + (hash ? ensure_start(hash, '#') : '')}
		{@attach contextmenu_attachment(contextmenu_entries)}
	>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
		{#if children}
			{@render children()}
		{:else}
			{module_path}
		{/if}
	</a>
{:else}
	<!-- Fallback to plain text if not found -->
	{#if children}
		{@render children()}
	{:else}
		{module_path}
	{/if}
{/if}
