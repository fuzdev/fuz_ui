<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import SwapButton from '#lib/SwapButton.svelte';

	const {
		button_props
	}: {
		button_props: Omit<ComponentProps<typeof SwapButton>, 'swapped'>;
	} = $props();

	let swapped = $state(false);

	export const set_swapped = (value: boolean): void => {
		swapped = value;
	};
</script>

<SwapButton {...button_props} {swapped} />
