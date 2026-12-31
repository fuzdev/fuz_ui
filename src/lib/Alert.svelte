<!--
@component

A message with the color and icon of its `status`, in a `<div role="alert">`. For something to
click, render a button in it.

@see https://www.w3.org/WAI/ARIA/apg/patterns/alert/

@cssprop --alert_min_height - minimum height of the alert, `auto` when unset
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import { alert_status_options, type AlertStatus } from './alert.ts';

	const {
		status = 'inform',
		color,
		icon,
		children,
		...rest
	}: OmitStrict<SvelteHTMLElements['div'], 'children' | 'onclick'> & {
		status?: AlertStatus;
		/** The color of the text and the border, the status's by default. */
		color?: string;
		/**
		 * A decorative icon, hidden from assistive tech: a string, or a snippet given the
		 * status's icon. Defaults to the status's icon, and `null` or an empty string is none.
		 */
		icon?: string | Snippet<[icon: string]> | null | undefined;
		children: Snippet;
	} = $props();

	const options = $derived(alert_status_options[status]);
	// TODO change this to use the hue and put transparency on the borders, or add a borderColor option
	const { color: status_color, icon: status_icon } = $derived(options);
	const final_color = $derived(color ?? status_color);
	const final_icon = $derived(typeof icon === 'string' ? icon : status_icon);
</script>

<div role="alert" {...rest} class={['alert panel', rest.class]} style:--text_color={final_color}>
	{#if icon === undefined || icon}
		<div class="icon" aria-hidden="true">
			{#if typeof icon === 'function'}
				{@render icon(final_icon)}
			{:else}
				{final_icon}
			{/if}
		</div>
	{/if}
	<div class="content">
		{@render children()}
	</div>
</div>

<style>
	.alert {
		min-height: var(--alert_min_height);
		width: 100%;
		color: var(--text_color);
		font-size: var(--font_size_md);
		border-width: var(--border_width_1);
		border-style: var(--border_style);
		border-color: var(--text_color);
		display: flex;
		align-items: center;
		padding: var(--space_xs2) var(--space_lg) var(--space_xs2) var(--space_xs);
		margin-bottom: var(--space_lg);
	}
	.alert:last-child {
		margin-bottom: 0;
	}
	.icon {
		display: flex;
		align-items: center;
		justify-content: center;
		margin-right: var(--space_md);
		font-size: var(--font_size_xl2);
		min-width: var(--font_size_xl2);
		text-align: center;
	}
	.content {
		text-align: left;
		flex: 1;
	}
</style>
