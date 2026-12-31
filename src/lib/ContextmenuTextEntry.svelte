<script lang="ts">
	import type { Snippet } from 'svelte';

	import type { SvgData } from './svg.ts';
	import ContextmenuEntry from './ContextmenuEntry.svelte';
	import { contextmenu_context, type ContextmenuRun } from './contextmenu_state.svelte.ts';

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

	// checked here too, so the error names this component and not the `ContextmenuEntry` it renders
	contextmenu_context.get(
		'`ContextmenuTextEntry` requires `contextmenu_context`, which `ContextmenuRoot` sets'
	);

	// TODO consider making this the implicit default entry, so consumers can simply declare `{run, label}`
</script>

<ContextmenuEntry {run} {icon} {disabled}>
	{label}
</ContextmenuEntry>
