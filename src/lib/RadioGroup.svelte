<!--
@component

A group of joined buttons that work as radio buttons, for a choice between a few options that
should all be visible at once.

It's one tab stop. The arrow keys move the focus and select at once, as in a native radio group, so
a choice that costs something on every step, like a request, belongs in `aria-pressed` buttons.

A `class` of `unstyled` drops the joined row and its color, and leaves plain buttons as the group's
children, for the caller to lay out.
-->
<script lang="ts" generics="T">
	import { swallow } from '@fuzdev/fuz_util/dom.ts';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import { radio_handle_keydown } from './radio_helpers.ts';

	let {
		options,
		value = $bindable(),
		onselect,
		label,
		option_label,
		disabled = false,
		key = (option: T): unknown => option,
		children,
		...rest
	}: OmitStrict<SvelteHTMLElements['div'], 'children' | 'onselect' | 'role' | 'aria-label'> & {
		options: ReadonlyArray<T>;
		/**
		 * The selected option, compared by identity; bindable. With no match, none is selected. An
		 * owner that may refuse a pick binds a getter and a setter. Not bound, the group shows a
		 * pick until it's passed another value.
		 */
		// eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents -- it reads the generic as `unknown`
		value: NoInfer<T> | undefined;
		/**
		 * Called after a pick by click or key, even one the owner refuses, but not for the option
		 * that's already selected.
		 */
		onselect?: (option: T) => void;
		/** The text of an option, and its accessible name when `children` renders it. */
		option_label: (option: T) => string;
		/** Whether every option is disabled. */
		disabled?: boolean;
		/**
		 * The key of an option in the list, unique among the options. It defaults to the option
		 * itself, so a button keeps its focus when its label changes.
		 */
		key?: (option: T) => unknown;
		/** Custom button content in place of the label text. */
		children?: Snippet<[option: T, selected: boolean]>;
		/**
		 * The group's accessible name. It's required unless `aria-labelledby` has the `id` of a
		 * visible title.
		 */
		label?: string;
	} & ({ label: string } | { 'aria-labelledby': string }) = $props();

	// read once for all the options: a pick may write to an object the owner makes in its markup,
	// and nothing tells the options, so one that read it later would disagree with the rest
	const selected_option = $derived(value);

	const tab_stop = $derived(
		options.some((option) => option === selected_option) ? selected_option : options[0]
	);
</script>

<div {...rest} class={['radio-group', rest.class]} role="radiogroup" aria-label={label}>
	{#each options as option (key(option))}
		{const selected = $derived(option === selected_option)}
		<button
			type="button"
			class={['radio-group-item', { selected }]}
			role="radio"
			aria-label={children && option_label(option)}
			aria-checked={selected}
			{disabled}
			tabindex={option === tab_stop ? 0 : -1}
			onkeydown={radio_handle_keydown}
			onclick={(e) => {
				swallow(e);
				if (selected) return;
				value = option;
				onselect?.(option);
			}}
		>
			<!-- a `span`, since a `button` holds phrasing content -->
			<span class="content">
				{#if children}
					{@render children(option, selected)}
				{:else}
					{option_label(option)}
				{/if}
			</span>
		</button>
	{/each}
</div>

<style>
	.radio-group:not(:global(.unstyled)) {
		display: flex;
		flex-direction: row;
		justify-content: center;
	}
	.content {
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.radio-group:not(:global(.unstyled)) .content {
		padding: 0 var(--space_lg);
	}
	.radio-group:not(:global(.unstyled)) .radio-group-item {
		--fill: var(--palette_a_60);
		--text_color: var(--palette_a_70);
		--border_color: var(--palette_a_60);
		--outline_color: var(--palette_a_60);
		border-radius: 0;
	}
	.radio-group:not(:global(.unstyled)) .radio-group-item:first-child {
		border-start-start-radius: var(--border_radius, var(--border_radius_md));
		border-end-start-radius: var(--border_radius, var(--border_radius_md));
	}
	.radio-group:not(:global(.unstyled)) .radio-group-item:last-child {
		border-start-end-radius: var(--border_radius, var(--border_radius_md));
		border-end-end-radius: var(--border_radius, var(--border_radius_md));
	}
</style>
