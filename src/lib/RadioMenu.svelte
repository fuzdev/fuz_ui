<!--
@component

A horizontal menu of joined `menuitemradio` buttons with one selected, for a choice between a few
options that should all be visible at once.
-->
<script lang="ts" generics="T">
	import { swallow } from '@fuzdev/fuz_util/dom.ts';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';

	let {
		options,
		value = $bindable(),
		onselect,
		label,
		title,
		key = (option: T): unknown => option,
		children,
		...rest
	}: OmitStrict<SvelteHTMLElements['menu'], 'title' | 'children' | 'onselect'> & {
		options: Array<T>;
		/** The selected option, compared by identity; bindable. */
		value: T;
		/** Called after a click on an option, the selected one included. */
		onselect?: (option: T) => void;
		/** The display text of an option - also the default `title` source. */
		label: (option: T) => string;
		/**
		 * A button's `title`. Defaults to the texts' `select_option` or `option_is_selected`, given
		 * the `label`.
		 */
		title?: (option: T, selected: boolean) => string;
		/**
		 * The key of an option in the list, unique among the options. It defaults to the option
		 * itself, so a button keeps its focus when its label changes.
		 */
		key?: (option: T) => unknown;
		/** Custom button content in place of the label text. */
		children?: Snippet<[option: T, selected: boolean]>;
	} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const title_of = (option: T, selected: boolean): string =>
		title
			? title(option, selected)
			: selected
				? texts.option_is_selected({ option: label(option) })
				: texts.select_option({ option: label(option) });
</script>

<menu {...rest} class={['radio-menu unstyled', rest.class]}>
	{#each options as option (key(option))}
		{const selected = $derived(option === value)}
		<button
			type="button"
			class={['radio-menu-item palette_a', { selected }]}
			role="menuitemradio"
			title={title_of(option, selected)}
			aria-checked={selected}
			onclick={(e) => {
				swallow(e);
				value = option;
				onselect?.(option);
			}}
		>
			<div class="content">
				{#if children}
					{@render children(option, selected)}
				{:else}
					{label(option)}
				{/if}
			</div>
		</button>
	{/each}
</menu>

<style>
	.radio-menu {
		display: flex;
		flex-direction: row;
		justify-content: center;
	}
	.content {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0 var(--space_lg);
	}
	.radio-menu-item {
		border-radius: 0;
	}
	.radio-menu-item:first-child {
		border-top-left-radius: var(--border_radius, var(--border_radius_md));
		border-bottom-left-radius: var(--border_radius, var(--border_radius_md));
	}
	.radio-menu-item:last-child {
		border-top-right-radius: var(--border_radius, var(--border_radius_md));
		border-bottom-right-radius: var(--border_radius, var(--border_radius_md));
	}
</style>
