<script lang="ts">
	// Test harness: a `Dialog` that `show` opens and closes, around a button to focus.
	import Dialog from '#lib/Dialog.svelte';

	let show = $state(true);

	export const set_show = (value: boolean): void => {
		show = value;
	};
</script>

<Dialog {show}>
	<button type="button">inner</button>
</Dialog>
