<script lang="ts">
	/**
	 * A contextmenu checkbox item (`menuitemcheckbox`) that flips a bindable
	 * boolean. Its text names the setting, "{label} enabled", and a checkmark
	 * shows while `enabled`; the checked state is announced, so the text never
	 * says the action. Takes `label` or `children`, one of the two.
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
	}: OmitStrict<Partial<ComponentProps<typeof ContextmenuEntry>>, 'children' | 'checked'> & {
		enabled: boolean;
	} & (
			| {
					/** The setting, in the default text "{label} enabled". */
					label: string;
					children?: undefined;
			  }
			| {
					label?: undefined;
					/** Replaces the default text, given `enabled`; name the setting, not the action. */
					children: Snippet<[enabled: boolean]>;
			  }
		) = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());
</script>

<ContextmenuEntry {...rest} {run} {icon} checked={enabled}>
	{#if children}
		{@render children(enabled)}
	{:else}
		{texts.contextmenu_enabled({ label: label! })}
	{/if}
</ContextmenuEntry>

{#snippet icon_default()}
	<!-- a bare `Svg` fills the icon column like other entries' icons; hidden, since
		`aria-checked` already says it -->
	{#if enabled}<Svg data={icon_checkmark} aria-hidden="true" />{/if}
{/snippet}
