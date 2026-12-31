<!--
@component

Links to a tome's page, with the tome's title as its default text. In DEV it throws outside
`Docs`, or for a `slug` that no tome has. In production the text falls back to the slug.
-->
<script lang="ts">
	import { DEV } from 'esm-env';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import { tome_get_by_slug, tome_to_pathname, tome_to_title, tomes_context } from './tome.ts';
	import { DOCS_PATH_DEFAULT, docs_links_context } from './docs_helpers.svelte.ts';

	const docs_links = docs_links_context.get_maybe();

	const {
		slug,
		docs_path = docs_links?.root_path ?? DOCS_PATH_DEFAULT,
		hash,
		children,
		class: class_prop = 'chip',
		...rest
	}: SvelteHTMLElements['a'] & {
		slug: string; // TODO type, generate from `tomes`?
		/**
		 * The docs root as a route, without the app's base path. Defaults to the root in
		 * `docs_links_context`.
		 */
		docs_path?: string;
		/** URL fragment to append, with or without the `#`. */
		hash?: string;
		/** Defaults to `chip`, which a `class` replaces, so `''` gives a plain link. */
		class?: SvelteHTMLElements['a']['class'];
	} = $props();

	const get_tomes = tomes_context.get_maybe();

	if (DEV) {
		$effect(() => {
			if (!get_tomes) throw Error('`TomeLink` requires `tomes_context`, which `Docs` sets');
			tome_get_by_slug(slug); // throws if not found
		});
	}

	const label = $derived.by(() => {
		const tome = get_tomes?.().get(slug);
		return tome ? tome_to_title(tome) : slug;
	});

	// TODO add contextmenu behavior
</script>

<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
<a {...rest} class={['tome-link', class_prop]} href={tome_to_pathname(slug, docs_path, hash)}>
	{#if children}{@render children()}{:else}{label}{/if}
</a>
