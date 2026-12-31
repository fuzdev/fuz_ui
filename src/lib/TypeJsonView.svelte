<!--
@component

Renders svelte-docinfo's `TypeJson` tree as inline code, linking the names that resolve in
the library of `library_context`, which it requires.

A name that the tree places in a module resolves in that module only, and any other resolves
in the whole library. Names inside the tree's terminal text, like a function type's, link as
they would in a flat string (`link_type_json_terminals`).
-->
<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';
	import type { TypeJson } from 'svelte-docinfo/types.js';
	import { typeJsonToTokens } from 'svelte-docinfo/declaration-helpers.js';

	import DeclarationLink from './DeclarationLink.svelte';
	import { library_context } from './library.svelte.ts';
	import { link_type_json_terminals } from './type_link.ts';

	const { type_info }: { type_info: TypeJson } = $props();

	const get_library = library_context.get(
		'`TypeJsonView` requires `library_context`; set it in your docs layout'
	);
	const library = $derived(get_library());

	const tokens = $derived(
		link_type_json_terminals(typeJsonToTokens(type_info), (name) =>
			library.declaration_by_name.has(name)
		)
	);

	// a bare name renders without the code wrapper, matching the plain chip
	// link `TypeLink` produces for whole-string matches
	const bare_name_token = $derived(
		tokens.length === 1 && tokens[0]!.kind === 'name' ? tokens[0]! : undefined
	);

	// the gate mirrors `DeclarationLink`'s resolution exactly — a moduled token
	// (registry-recovered reference) is scoped to its declaring module with no
	// by-name fallback, so the gate can't admit a name the link then fails on
	const resolves = (name: string, module?: string): boolean =>
		module === undefined
			? library.declaration_by_name.has(name)
			: library.module_by_path.get(module)?.get_declaration_by_name(name) !== undefined;
</script>

{#snippet name_view(name: string, module: string | undefined)}
	{#if resolves(name, module)}
		<DeclarationLink {name} module_path={module} />
	{:else}
		<Code lang="ts" content={name} inline />
	{/if}
{/snippet}

{#if bare_name_token}
	{@render name_view(bare_name_token.name, bare_name_token.module)}
{:else}
	<!-- token adjacency survives the multi-line template: Svelte trims
		block-boundary whitespace here, locked by the `TypeJsonView` render tests
		(`textContent` equality would catch stray spaces) -->
	<code class="type-json-view">
		{#each tokens as token, i (i)}
			{#if token.kind === 'text'}
				{token.text}
			{:else if token.kind === 'name'}
				{@render name_view(token.name, token.module)}
			{:else}
				<Code lang="ts" content={token.text} inline />
			{/if}
		{/each}
	</code>
{/if}

<style>
	/* the outer element is the one code pill; inner `Code` fragments contribute
	   syntax coloring only */
	.type-json-view :global(code) {
		background: transparent;
		padding: 0;
	}
</style>
