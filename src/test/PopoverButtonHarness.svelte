<script lang="ts">
	import PopoverButton from '#lib/PopoverButton.svelte';
	import type { Position } from '#lib/position_helpers.ts';
	import type { Popover } from '#lib/popover.svelte.ts';

	const { position, popover }: { position?: Position; popover?: Popover } = $props();
</script>

<!-- a custom trigger, attaching `popover.trigger()` with no params -->
<PopoverButton {position} {popover}>
	{#snippet button(popover)}
		<button type="button" {@attach popover.trigger()}>custom</button>
	{/snippet}
	{#snippet popover_content()}
		<div>content</div>
	{/snippet}
</PopoverButton>
