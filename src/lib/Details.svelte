<!--
@component

A `<details>` that renders its children only while it's open, and slides them in. Pass `eager`,
or use a plain `<details>`, when the closed content must be findable in the page.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { slide } from 'svelte/transition';

	// TODO it may be possible to cleanly add the transition with eager rendering by intercepting the open user action
	// in this case, eager rendering is probably the better default to retain `ctrl+f` functionality

	let {
		open = $bindable(),
		eager,
		summary_attrs,
		summary,
		children,
		...rest
	}: SvelteHTMLElements['details'] & {
		open?: boolean;
		/**
		 * Whether to render the children while closed too, so the browser's find-in-page can
		 * reach them. They open without a transition, as in a plain `<details>`.
		 * @default false
		 */
		eager?: boolean;
		summary: string | Snippet;
		summary_attrs?: SvelteHTMLElements['summary'];
		children: Snippet;
	} = $props();

	// TODO why doesn't the slide out work?
</script>

<details {...rest} bind:open>
	<summary {...summary_attrs}>
		{#if typeof summary === 'string'}
			{summary}
		{:else}
			{@render summary()}
		{/if}
	</summary>
	{#if eager}
		{@render children()}
	{:else if open}
		<div transition:slide>{@render children()}</div>
	{/if}
</details>
