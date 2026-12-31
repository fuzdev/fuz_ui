<!--
@component

Test harness: a `Tabs` bar around one `Tab` per item, each item's props with its text as `text`.
With `wrapped`, each `Tab` gets a CSS variable, so Svelte puts an element around it.
-->
<script lang="ts">
	import type { ComponentProps } from 'svelte';

	import Tab from '#lib/Tab.svelte';
	import Tabs from '#lib/Tabs.svelte';

	const {
		tabs,
		wrapped = false,
		...rest
	}: Omit<ComponentProps<typeof Tabs>, 'children' | 'label'> & {
		label: string;
		tabs: Array<Omit<ComponentProps<typeof Tab>, 'children'> & { text: string }>;
		wrapped?: boolean;
	} = $props();
</script>

<Tabs {...rest}>
	{#each tabs as { text, ...tab } (text)}
		{#if wrapped}
			<Tab {...tab} --tabs_link_padding="0">{text}</Tab>
		{:else}
			<Tab {...tab}>{text}</Tab>
		{/if}
	{/each}
</Tabs>
