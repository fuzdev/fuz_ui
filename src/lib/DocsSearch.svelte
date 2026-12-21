<script lang="ts">
	import type { SvelteHTMLElements } from 'svelte/elements';

	import { icon_close } from './icons.ts';
	import Svg from './Svg.svelte';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';
	import { tooltip } from './tooltip_state.svelte.ts';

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
		 * Defaults to the texts' `docs_search_placeholder`.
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

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const has_search = $derived(search_query.trim().length > 0);

	const total_text = $derived.by(() => {
		const parts: Array<string> = [];
		if (module_count !== undefined) parts.push(texts.api_module_count({ count: module_count }));
		if (declaration_count !== undefined) {
			parts.push(texts.api_declaration_count({ count: declaration_count }));
		}
		return parts.join(' · ');
	});

	// "found" ends the line, on the last count, so a translation can agree it with that count
	const result_text = $derived.by(() => {
		const parts: Array<string> = [];
		if (filtered_declaration_count === undefined) {
			if (filtered_module_count !== undefined) {
				parts.push(texts.docs_search_found_modules({ count: filtered_module_count }));
			}
		} else {
			if (filtered_module_count !== undefined) {
				parts.push(texts.api_module_count({ count: filtered_module_count }));
			}
			parts.push(texts.docs_search_found_declarations({ count: filtered_declaration_count }));
		}
		return parts.join(' · ');
	});
</script>

<label class="block relative">
	<input
		{...rest}
		type="search"
		placeholder={placeholder ?? texts.docs_search_placeholder()}
		bind:value={search_query}
	/>
	{#if has_search}
		<button
			type="button"
			class="plain icon_button absolute right:0 top:0"
			onclick={() => {
				search_query = '';
			}}
			{...tooltip(texts.docs_search_clear(), { label: true })}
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
