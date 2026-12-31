<!--
@component

A contextmenu checkbox item (`menuitemcheckbox`) that flips a bindable boolean, with a
checkmark while it's on. Its text names the setting, "{label} enabled", and never the
action, since the checked state is announced beside it.
-->
<script lang="ts">
	import type { ComponentProps, Snippet } from 'svelte';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';

	import ContextmenuEntry from './ContextmenuEntry.svelte';
	import { contextmenu_context } from './contextmenu_state.svelte.ts';
	import Svg from './Svg.svelte';
	import { icon_checkmark } from './icons.ts';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';

	let {
		// eslint-disable-next-line @typescript-eslint/no-useless-default-assignment -- `$bindable()` is no default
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
					/** Replaces the default text, given `enabled`; name the setting, not the action. */
					children?: undefined;
			  }
			| {
					label?: undefined;
					/** Replaces the default text, given `enabled`; name the setting, not the action. */
					children: Snippet<[enabled: boolean]>;
			  }
		) = $props();

	// checked here too, so the error names this component and not the `ContextmenuEntry` it renders
	contextmenu_context.get(
		'`ContextmenuToggleEntry` requires `contextmenu_context`, which `ContextmenuRoot` sets'
	);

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
