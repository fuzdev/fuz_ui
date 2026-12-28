<script lang="ts">
	import PopoverButton from '#lib/PopoverButton.svelte';
	import type { Alignment, Position } from '#lib/position_helpers.ts';
	import type { Popover } from '#lib/popover.svelte.ts';

	const {
		position,
		align,
		disabled,
		expose
	}: {
		position?: Position;
		align?: Alignment;
		disabled?: boolean;
		/** Hands the test the button's own popover. */
		expose?: (popover: Popover) => void;
	} = $props();
</script>

<!-- a custom trigger, attaching `popover.trigger` itself -->
<PopoverButton {position} {align} {disabled}>
	{#snippet button(popover)}
		{expose?.(popover)}
		<button type="button" {@attach popover.trigger}>custom</button>
	{/snippet}
	{#snippet popover_content()}
		<div>content</div>
	{/snippet}
</PopoverButton>
