<script lang="ts">
	import type { Snippet } from 'svelte';

	import type { SvgData } from './svg.ts';
	import ContextmenuEntry from './ContextmenuEntry.svelte';
	import type { ContextmenuRun } from './contextmenu_state.svelte.ts';

	const {
		run,
		label,
		icon,
		disabled
	}: {
		run: ContextmenuRun;
		label: string;
		icon?: SvgData | string | Snippet;
		disabled?: boolean;
	} = $props();

	// TODO consider making this the implicit default entry, so consumers can simply declare `{run, label}`
</script>

<ContextmenuEntry {run} {icon} {disabled}>
	{label}
</ContextmenuEntry>
