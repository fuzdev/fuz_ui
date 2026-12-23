<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import { ContextmenuState, contextmenu_context } from '#lib/contextmenu_state.svelte.ts';
	import ContextmenuCopyEntry from '#lib/ContextmenuCopyEntry.svelte';
	import ContextmenuLinkEntry from '#lib/ContextmenuLinkEntry.svelte';
	import ContextmenuToggleEntry from '#lib/ContextmenuToggleEntry.svelte';

	const {
		copy_props,
		link_props,
		toggle_label,
		initial_enabled = false,
		onenabled
	}: {
		/** Renders a `ContextmenuCopyEntry` with these props. */
		copy_props?: ComponentProps<typeof ContextmenuCopyEntry>;
		/** Renders a `ContextmenuLinkEntry` with these props. */
		link_props?: ComponentProps<typeof ContextmenuLinkEntry>;
		/** Renders a `ContextmenuToggleEntry` with this label. */
		toggle_label?: string;
		initial_enabled?: boolean;
		onenabled?: (enabled: boolean) => void;
	} = $props();

	const contextmenu = new ContextmenuState();
	contextmenu_context.set(() => contextmenu);

	// svelte-ignore state_referenced_locally
	let enabled = $state(initial_enabled);
	$effect(() => onenabled?.(enabled));
</script>

{#if copy_props}
	<ContextmenuCopyEntry {...copy_props} />
{:else if link_props}
	<ContextmenuLinkEntry {...link_props} />
{:else if toggle_label !== undefined}
	<ContextmenuToggleEntry bind:enabled label={toggle_label} />
{/if}
