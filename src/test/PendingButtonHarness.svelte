<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import PendingButton from '#lib/PendingButton.svelte';

	const {
		button_props,
		onsubmit
	}: {
		button_props: Omit<ComponentProps<typeof PendingButton>, 'children'>;
		onsubmit: () => void;
	} = $props();
</script>

<form
	onsubmit={(e) => {
		e.preventDefault();
		onsubmit();
	}}
>
	<PendingButton type="submit" {...button_props}>save</PendingButton>
</form>
