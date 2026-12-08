<!--
@component

Renders a label whose values render as markup (a link, a chip, code): the
label's text as text, and `children` in each slot's place, given the slot's
name, in the order the label's language puts them. See `split_label`.
-->
<script lang="ts" generics="T extends string">
	import type { Snippet } from 'svelte';

	import { split_label } from './fuz_ui_labels.ts';

	const {
		label,
		slots,
		children
	}: {
		/** A label whose values are the slots, such as `api_from`. */
		label: (params: Record<T, string>) => string;
		/** The slot names, the label's value names. */
		slots: ReadonlyArray<T>;
		/** Renders a slot's markup, given its name. */
		children: Snippet<[slot: T]>;
	} = $props();

	const pieces = $derived(split_label(label, slots));
</script>

{#each pieces as piece, i (i)}
	{#if piece.slot}{@render children(piece.slot)}{:else}{piece.text}{/if}
{/each}
