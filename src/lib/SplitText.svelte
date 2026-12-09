<!--
@component

Renders a text whose values render as markup (a link, a chip, code): the
text's own words as text, and `children` in each slot's place, given the
slot's name, in the order the text's language puts them. See fuz_util's
`split_text`.
-->
<script lang="ts" generics="T extends string">
	import type { Snippet } from 'svelte';

	import { split_text } from '@fuzdev/fuz_util/texts.ts';

	const {
		text,
		slots,
		children
	}: {
		/** A text whose values are the slots, such as `api_from`. */
		text: (params: Record<T, string>) => string;
		/** The slot names, the text's value names. */
		slots: ReadonlyArray<T>;
		/** Renders a slot's markup, given its name. */
		children: Snippet<[slot: T]>;
	} = $props();

	const pieces = $derived(split_text(text, slots));
</script>

{#each pieces as piece, i (i)}
	{#if piece.slot}{@render children(piece.slot)}{:else}{piece.text}{/if}
{/each}
