<!--
@component

Test harness: sets `fuz_ui_labels_context` to the given labels and the docs
contexts `ApiModule` needs, then renders `ApiModule` for a module with each
kind of re-export, for `fuz_ui_labels` server-render tests.
-->
<script lang="ts">
	import ApiModule from '#lib/ApiModule.svelte';
	import { DocsLinks, docs_links_context } from '#lib/docs_helpers.svelte.ts';
	import { fuz_ui_labels_context, type FuzUiLabels } from '#lib/fuz_ui_labels.ts';
	import { Library } from '#lib/library.svelte.ts';
	import type { Tome } from '#lib/tome.ts';

	const { labels }: { labels: FuzUiLabels } = $props();

	// svelte-ignore state_referenced_locally
	fuz_ui_labels_context.set(() => labels);
	docs_links_context.set(new DocsLinks());

	const library = new Library({
		pkg_json: { name: 'pkg', version: '0.0.0', repository: 'https://github.com/fuzdev/pkg' },
		source_json: {
			name: 'pkg',
			version: '0.0.0',
			modules: [
				{
					path: 'a.ts',
					starExports: ['b.ts'],
					externalStarExports: ['ext'],
					reExports: [{ name: 'X', module: 'b.ts', typeOnly: true }],
					externalReExports: [{ name: 'Y', specifier: 'ext2', originalName: 'Z' }]
				},
				{ path: 'b.ts' }
			]
		}
	} as any);

	const tome: Tome = {
		slug: 'api',
		category: 'guide',
		Component: undefined as any,
		related_tomes: [],
		related_modules: [],
		related_declarations: []
	};
</script>

<ApiModule module_path="a.ts" {library} {tome} />
