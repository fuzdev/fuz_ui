<script lang="ts">
	import type { SvelteHTMLElements } from 'svelte/elements';

	import { icon_close } from './icons.ts';
	import Svg from './Svg.svelte';
	import { fuz_ui_labels_context } from './fuz_ui_labels.ts';

	let {
		placeholder,
		module_count,
		declaration_count,
		filtered_module_count,
		filtered_declaration_count,
		search_query = $bindable(), // eslint-disable-line @typescript-eslint/no-useless-default-assignment
		...rest
	}: SvelteHTMLElements['input'] & {
		/**
		 * Defaults to the labels' `docs_search_placeholder`.
		 */
		placeholder?: string;
		/**
		 * Total number of modules.
		 */
		module_count?: number;
		/**
		 * Total number of declarations.
		 */
		declaration_count?: number;
		/**
		 * Number of modules after filtering.
		 */
		filtered_module_count?: number;
		/**
		 * Number of declarations after filtering.
		 */
		filtered_declaration_count?: number;
		search_query: string;
	} = $props();

	const get_labels = fuz_ui_labels_context.get();
	const labels = $derived(get_labels());

	const has_search = $derived(search_query.trim().length > 0);

	const to_counts_text = (
		modules: number | undefined,
		declarations: number | undefined
	): string => {
		const parts: Array<string> = [];
		if (modules !== undefined) parts.push(labels.api_module_count({ count: modules }));
		if (declarations !== undefined) {
			parts.push(labels.api_declaration_count({ count: declarations }));
		}
		return parts.join(' · ');
	};

	const total_text = $derived(to_counts_text(module_count, declaration_count));

	// "found" ends the line, on the last count, so a translation can agree it with that count
	const result_text = $derived.by(() => {
		const parts: Array<string> = [];
		if (filtered_declaration_count === undefined) {
			if (filtered_module_count !== undefined) {
				parts.push(labels.docs_search_found_modules({ count: filtered_module_count }));
			}
		} else {
			if (filtered_module_count !== undefined) {
				parts.push(labels.api_module_count({ count: filtered_module_count }));
			}
			parts.push(labels.docs_search_found_declarations({ count: filtered_declaration_count }));
		}
		return parts.join(' · ');
	});
</script>

<label class="block relative">
	<input
		{...rest}
		type="search"
		placeholder={placeholder ?? labels.docs_search_placeholder()}
		bind:value={search_query}
	/>
	{#if has_search}
		<button
			type="button"
			class="plain icon_button absolute right:0 top:0"
			onclick={() => {
				search_query = '';
			}}
			title={labels.docs_search_clear()}
			aria-label={labels.docs_search_clear()}
		>
			<Svg data={icon_close} />
		</button>
	{/if}
</label>

<p>
	{#if has_search && result_text}
		{result_text}
	{:else if total_text}
		{total_text}
	{/if}
</p>
