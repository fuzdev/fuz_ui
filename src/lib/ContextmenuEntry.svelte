<script lang="ts">
	import { onDestroy, type Snippet } from 'svelte';
	import { swallow } from '@fuzdev/fuz_util/dom.ts';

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

	const get_contextmenu = contextmenu_context.get();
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

	let activate_timeout: NodeJS.Timeout | null = null;
	onDestroy(() => {
		if (activate_timeout !== null) clearTimeout(activate_timeout);
	});
</script>

<!-- disabling the a11y warning because a parent element handles keyboard events -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<li
	class={['menuitem plain selectable deselectable', { selected, disabled }]}
	role={checked === undefined ? 'menuitem' : 'menuitemcheckbox'}
	aria-checked={checked}
	aria-disabled={disabled}
	tabindex="-1"
	title={failed
		? error_message === null
			? texts.contextmenu_error()
			: texts.contextmenu_error_message({ message: error_message })
		: undefined}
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
		<div class="menuitem_icon">
			<ContextmenuIcon {icon} />
		</div>
		<div class="menuitem_title">{@render children()}</div>
		{#if pending}<PendingAnimation />{:else if failed}⚠️{/if}
	</div>
</li>
