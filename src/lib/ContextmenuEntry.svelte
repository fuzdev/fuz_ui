<!--
@component

A contextmenu entry that calls `run`. The menu then closes, unless `run` fails or says to keep it
open (`ContextmenuActivateResult`), and while `run` is pending the entry shows an animation.
-->
<script lang="ts">
	import { onDestroy, type Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { swallow } from '@fuzdev/fuz_util/dom.ts';

	import { announce } from './announce.ts';
	import PendingAnimation from './PendingAnimation.svelte';
	import { contextmenu_context, type ContextmenuRun } from './contextmenu_state.svelte.ts';
	import type { SvgData } from './svg.ts';
	import ContextmenuIcon from './ContextmenuIcon.svelte';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';

	const {
		run,
		icon,
		children,
		disabled: disabled_prop = false,
		checked
	}: {
		run: ContextmenuRun;
		icon?: SvgData | string | Snippet;
		children: Snippet;
		disabled?: boolean;
		/**
		 * Makes the entry a checkbox item (`menuitemcheckbox`) in this state,
		 * which a screen reader announces, so the text names the setting rather
		 * than the action.
		 */
		checked?: boolean;
	} = $props();

	const get_contextmenu = contextmenu_context.get(
		'`ContextmenuEntry` requires `contextmenu_context`, which `ContextmenuRoot` sets'
	);
	const contextmenu = $derived(get_contextmenu());

	// add_entry registers on the current instance at init — not reactive to contextmenu getter changes
	const entry = get_contextmenu().add_entry(
		() => run,
		() => disabled_prop
	);

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const { selected, pending, failed, error_message } = $derived(entry);
	const disabled = $derived(entry.disabled());
	const error_title = $derived(
		failed
			? error_message === null
				? texts.contextmenu_error()
				: texts.contextmenu_error_message({ message: error_message })
			: undefined
	);

	// reads the entry and not the deriveds above, whose values don't change when a run fails
	// twice with the same message
	const announce_run: Attachment = (el) => {
		if (!entry.pending && !entry.failed) return;
		return announce(entry.pending ? texts.contextmenu_loading() : error_title!, el);
	};

	let activate_timeout: NodeJS.Timeout | null = null;
	onDestroy(() => {
		if (activate_timeout !== null) clearTimeout(activate_timeout);
	});
</script>

<li
	class={['menuitem plain selectable deselectable', { selected, disabled }]}
	role={checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
	aria-checked={checked}
	aria-disabled={disabled}
	tabindex="-1"
	{@attach contextmenu.focus_item(entry)}
	{@attach announce_run}
	title={error_title}
	onclick={disabled
		? undefined
		: () => {
				// This timeout lets event handlers react to the current DOM
				// before the item's changes are applied.
				if (activate_timeout !== null) clearTimeout(activate_timeout);
				activate_timeout = setTimeout(() => {
					activate_timeout = null;
					void contextmenu.activate(entry);
				});
			}}
	onmouseenter={disabled
		? undefined
		: (e) => {
				swallow(e);
				contextmenu.select(entry);
			}}
>
	<div class="menuitem_content">
		<div class="menuitem_icon" aria-hidden="true">
			<ContextmenuIcon {icon} />
		</div>
		<div class="menuitem_title">{@render children()}</div>
		{#if pending}
			<PendingAnimation aria-hidden="true" />
		{:else if failed}
			<span aria-hidden="true">⚠️</span>
		{/if}
	</div>
</li>
