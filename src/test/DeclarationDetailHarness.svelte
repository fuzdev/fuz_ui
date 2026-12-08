<!--
@component

Test harness: sets `library_context` around `DeclarationDetail` so its
`ModuleLink` can resolve against a caller-supplied (typically fake) `Library`,
and optionally the section depth its heading levels follow and the labels it
reads.
-->
<script lang="ts">
	import DeclarationDetail from '#lib/DeclarationDetail.svelte';
	import type { Declaration } from '#lib/declaration.svelte.ts';
	import { library_context, type Library } from '#lib/library.svelte.ts';
	import { section_depth_context } from '#lib/TomeSection.svelte';
	import { fuz_ui_labels_context, type FuzUiLabels } from '#lib/fuz_ui_labels.ts';

	const {
		declaration,
		library,
		depth,
		labels
	}: { declaration: Declaration; library: Library; depth?: number; labels?: FuzUiLabels } =
		$props();

	library_context.set(() => library);
	// svelte-ignore state_referenced_locally
	if (labels) fuz_ui_labels_context.set(() => labels);
	// svelte-ignore state_referenced_locally
	if (depth !== undefined) section_depth_context.set(depth);
</script>

<DeclarationDetail {declaration} />
