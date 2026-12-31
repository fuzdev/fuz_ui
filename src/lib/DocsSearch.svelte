<!--
@component

A search input with a line of counts under it: the totals, or while `search_query` isn't
blank the filtered counts, if any are given. A count that isn't given is left out.
-->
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
		 * Also names the input, unless there's an `aria-label`. Defaults to the texts'
		 * `docs_search_placeholder`.
		 */
		placeholder?: string;
		module_count?: number;
		declaration_count?: number;
		filtered_module_count?: number;
		filtered_declaration_count?: number;
		search_query: string;
	} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const placeholder_text = $derived(placeholder ?? texts.docs_search_placeholder());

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

	let input_el: HTMLInputElement | undefined = $state.raw();
</script>

<!-- no `label`, which would add the name of the clear button to the input's -->
<div class="relative mb_flow">
	<input
		{...rest}
		aria-label={rest['aria-label'] ?? placeholder_text}
		bind:this={input_el}
		type="search"
		placeholder={placeholder_text}
		bind:value={search_query}
	/>
	{#if has_search}
		<button
			type="button"
			class="plain icon_button absolute right:0 top:0"
			onclick={() => {
				search_query = '';
				// before the button unmounts and drops it
				input_el?.focus();
			}}
			{...tooltip(texts.docs_search_clear(), { label: true })}
		>
			<Svg data={icon_close} />
		</button>
	{/if}
</div>

<p role="status">
	{#if has_search && result_text}
		{result_text}
	{:else if total_text}
		{total_text}
	{/if}
</p>
