<script lang="ts">
	// Test harness: a contextmenu root around a button whose menu has entries and nested submenus,
	// an input beside it,
	// and one that an entry's run can put the focus in.
	import type { Component } from 'svelte';

	import { autofocus } from '#lib/autofocus.svelte.ts';
	import Contextmenu from '#lib/Contextmenu.svelte';
	import ContextmenuEntry from '#lib/ContextmenuEntry.svelte';
	import ContextmenuLinkEntry from '#lib/ContextmenuLinkEntry.svelte';
	import ContextmenuSubmenu from '#lib/ContextmenuSubmenu.svelte';
	import ContextmenuTextEntry from '#lib/ContextmenuTextEntry.svelte';
	import type { ContextmenuRun, ContextmenuState } from '#lib/contextmenu_state.svelte.ts';
	import type { ContextmenuRootBaseProps } from '#lib/contextmenu_helpers.ts';

	const {
		Root,
		contextmenu,
		scoped,
		disabled,
		run
	}: {
		Root: Component<ContextmenuRootBaseProps>;
		contextmenu: ContextmenuState;
		scoped?: boolean;
		/** Disables the outer submenu, and shows a disabled text entry. */
		disabled?: boolean;
		/** Runs the first entry. */
		run: ContextmenuRun;
	} = $props();

	let editing = $state(false);

	/** Shows an input that focuses itself, as an inline rename does. */
	export const edit = (): void => {
		editing = true;
	};
</script>

<Root {contextmenu} {scoped}>
	<Contextmenu>
		{#snippet entries()}
			<ContextmenuEntry {run} icon="F">first</ContextmenuEntry>
			<ContextmenuLinkEntry href="/x" icon="L">link</ContextmenuLinkEntry>
			{#if disabled}<ContextmenuTextEntry {run} label="text" disabled />{/if}
			<ContextmenuSubmenu icon="O" {disabled}>
				outer
				{#snippet menu()}
					<ContextmenuEntry run={() => {}}>outer entry</ContextmenuEntry>
					<ContextmenuSubmenu>
						inner
						{#snippet menu()}
							<ContextmenuEntry run={() => {}}>inner entry</ContextmenuEntry>
						{/snippet}
					</ContextmenuSubmenu>
				{/snippet}
			</ContextmenuSubmenu>
		{/snippet}
		<button type="button" class="opener">opener</button>
	</Contextmenu>
	<button type="button" class="elsewhere">elsewhere</button>
	<textarea class="editable"></textarea>
	{#if editing}<input {@attach autofocus()} />{/if}
</Root>
