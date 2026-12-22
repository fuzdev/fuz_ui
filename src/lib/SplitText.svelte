<!--
@component

Renders a text whose values are markup, such as a link or code. The text's own words render as
text, and `children` renders in place of each slot. The text decides the order, which differs
between languages. See fuz_util's `split_text`.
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
