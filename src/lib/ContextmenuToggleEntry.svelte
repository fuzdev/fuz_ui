<script lang="ts">
	/**
	 * A contextmenu entry that flips a bindable boolean, labeled with what a
	 * click does: "enable {label}" or "disable {label}". Takes `label` or
	 * `children`, one of the two.
	 *
	 * @module
	 */

	import type { ComponentProps, Snippet } from 'svelte';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';

	import ContextmenuEntry from './ContextmenuEntry.svelte';
	import Svg from './Svg.svelte';
	import { icon_checkmark } from './icons.ts';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';

	let {
		enabled = $bindable(),
		icon = icon_default,
		run = () => {
			enabled = !enabled;
		},
		label,
		children,
		...rest
	}: OmitStrict<Partial<ComponentProps<typeof ContextmenuEntry>>, 'children'> & {
		enabled: boolean;
	} & (
			| {
					/** What the entry enables or disables, in the default text. */
					label: string;
					children?: undefined;
			  }
			| {
					label?: undefined;
					/** Replaces the default text, given `enabled`. */
					children: Snippet<[enabled: boolean]>;
			  }
		) = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());
</script>

<ContextmenuEntry {...rest} {run} {icon}>
	{#if children}
		{@render children(enabled)}
	{:else if enabled}
		{texts.contextmenu_disable({ label: label! })}
	{:else}
		{texts.contextmenu_enable({ label: label! })}
	{/if}
</ContextmenuEntry>

{#snippet icon_default()}
	<span class:dormant={enabled} class:font_size_xs={enabled}><Svg data={icon_checkmark} /></span>
{/snippet}
