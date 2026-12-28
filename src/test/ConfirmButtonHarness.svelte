<script lang="ts">
	import ConfirmButton from '#lib/ConfirmButton.svelte';
	import type { Position } from '#lib/position_helpers.ts';

	const {
		onconfirm,
		hide_on_confirm,
		expose
	}: {
		onconfirm: () => void;
		hide_on_confirm?: boolean;
		/** Hands the test setters for the props it changes after mount. */
		expose: (setters: {
			set_pending: (v: boolean) => void;
			set_disabled: (v: boolean) => void;
			set_position: (v: Position | undefined) => void;
			set_title: (v: string) => void;
		}) => void;
	} = $props();

	let pending = $state(false);
	let disabled = $state(false);
	let position: Position | undefined = $state();
	let title = $state('delete item');

	// svelte-ignore state_referenced_locally
	expose({
		set_pending: (v) => (pending = v),
		set_disabled: (v) => (disabled = v),
		set_position: (v) => (position = v),
		set_title: (v) => (title = v)
	});
</script>

<ConfirmButton
	{onconfirm}
	{hide_on_confirm}
	{pending}
	{disabled}
	{position}
	label="delete"
	{title}
	class="plain"
/>
