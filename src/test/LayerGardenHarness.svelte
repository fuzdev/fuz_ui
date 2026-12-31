<!--
@component

Test harness: two `LayerGarden`s of one `garden` on a page.
-->
<script lang="ts">
	import type { LayerGardenLayout } from '#lib/layer_garden.ts';
	import LayerGarden from '#lib/LayerGarden.svelte';

	const { garden }: { garden: LayerGardenLayout } = $props();
</script>

<LayerGarden {garden} />
<LayerGarden {garden} />
