<script lang="ts">
	import PopoverButton from '#lib/PopoverButton.svelte';
	import type { Position } from '#lib/position_helpers.ts';

	const { position }: { position?: Position } = $props();
</script>

<!-- a custom trigger, attaching `popover.trigger()` with no params -->
<PopoverButton {position}>
	{#snippet button(popover)}
		<button type="button" {@attach popover.trigger()}>custom</button>
	{/snippet}
	{#snippet popover_content()}
		<div>content</div>
	{/snippet}
</PopoverButton>
