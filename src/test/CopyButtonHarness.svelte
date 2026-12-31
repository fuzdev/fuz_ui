<script lang="ts">
	// Test harness: an owner that changes `CopyButton`'s `text`, with a typed `oncopy`.
	import CopyButton from '#lib/CopyButton.svelte';

	const {
		initial_text,
		oncopy
	}: {
		initial_text: string | null;
		oncopy: (text: string, e: MouseEvent) => void;
	} = $props();

	// svelte-ignore state_referenced_locally
	let text = $state.raw(initial_text);

	export const set_text = (value: string | null): void => {
		text = value;
	};
</script>

<CopyButton {text} {oncopy} />
