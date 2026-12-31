<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import SwapButton from '#lib/SwapButton.svelte';
	import type { TooltipProps } from '#lib/tooltip_state.svelte.ts';

	const {
		button_props,
		get_attrs
	}: {
		button_props: Omit<ComponentProps<typeof SwapButton>, 'swapped'>;
		/** More props, made in the markup from `swapped`, as a tooltip that names the button is. */
		get_attrs?: (swapped: boolean) => TooltipProps;
	} = $props();

	let swapped = $state(false);

	export const set_swapped = (value: boolean): void => {
		swapped = value;
	};
</script>

<SwapButton {...button_props} {...get_attrs?.(swapped)} {swapped} />
