<!--
@component

A page with its own `<title>`, which it sets once, as a static one is.
-->
<script lang="ts">
	const props: { title: string } = $props();
	// svelte-ignore state_referenced_locally
	const { title } = { ...props };
</script>

<svelte:head>
	<title>{title}</title>
</svelte:head>
