<!--
@component

A list of `themes` to pick one from, with radio buttons that the arrow keys move between and select
at once. Without a `value` it changes the site's theme.
-->
<script lang="ts">
	import { swallow } from '@fuzdev/fuz_util/dom.ts';
	import type { Theme } from '@fuzdev/fuz_css/variable.ts';
	import { default_themes } from '@fuzdev/fuz_css/themes.ts';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import { create_theme_input_value, VALUE_FROM_THEME_STATE } from './theme_input_helpers.ts';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';
	import { radio_handle_keydown } from './radio_helpers.ts';
	import { tooltip } from './tooltip_state.svelte.ts';

	let {
		value = $bindable(VALUE_FROM_THEME_STATE),
		themes = default_themes,
		enable_editing = false,
		onselect,
		onedit,
		label,
		...rest
	}: OmitStrict<SvelteHTMLElements['div'], 'children' | 'onselect' | 'role' | 'aria-label'> & {
		/**
		 * The selected theme, matched by name; bindable. Without it, the input edits the `ThemeState` in
		 * `theme_state_context`, which `ThemeRoot` sets. Binding an `undefined` value throws in the browser, but an
		 * unbound one, or one that's `undefined` later, counts as absent, so a pick changes the
		 * site's theme. An owner that may refuse a pick binds a getter and a setter.
		 */
		value?: Theme;
		/**
		 * The themes on offer, each with a name of its own. The default is fuz_css's
		 * `default_themes`. An app that gives `ThemeRoot` its own `themes` passes them here too.
		 */
		themes?: ReadonlyArray<Theme>;
		/** Whether each theme gets a button that calls `onedit`. */
		enable_editing?: boolean;
		/**
		 * Called after a pick by click or key, even one the owner refuses, and for a click on the
		 * selected theme.
		 */
		onselect?: (theme: Theme) => void;
		/**
		 * Called by a click on a theme's edit button, which only `enable_editing` renders. The click
		 * doesn't select the theme.
		 */
		onedit?: (theme: Theme) => void;
		/** The group's accessible name in place of the texts' `theme`. */
		label?: string;
	} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const picked = create_theme_input_value(
		'ThemeInput',
		'theme',
		() => value,
		(v) => (value = v)
	);
	// read once for all the rows: a pick may write to an object that isn't reactive, and nothing
	// tells the rows, so one that read it later would disagree with the rest
	const selected_name = $derived(picked.current.name);
	const tab_stop_name = $derived(
		themes.some((theme) => theme.name === selected_name) ? selected_name : themes[0]?.name
	);
</script>

<div
	{...rest}
	class={['theme-input', rest.class]}
	role="radiogroup"
	aria-label={label ?? texts.theme()}
>
	{#each themes as theme (theme.name)}
		<!-- TODO @many proper equality check, won't work when we allow editing, need an id or unique names and a deep equality check -->
		{const selected = $derived(theme.name === selected_name)}
		<div class="row">
			<button
				type="button"
				class={['theme-button palette_a', { selected }]}
				role="radio"
				aria-checked={selected}
				tabindex={theme.name === tab_stop_name ? 0 : -1}
				onkeydown={radio_handle_keydown}
				onclick={(e) => {
					swallow(e);
					picked.current = theme;
					onselect?.(theme);
				}}
			>
				{theme.name}
			</button>
			{#if enable_editing}
				<button
					type="button"
					class="icon_button plain ml_sm"
					{...tooltip(texts.edit_theme({ theme: theme.name }), { label: true, position: 'right' })}
					onclick={(e) => {
						swallow(e);
						onedit?.(theme);
					}}
				>
					<span aria-hidden="true">•••</span>
				</button>
			{/if}
		</div>
	{/each}
</div>

<style>
	.theme-button {
		flex: 1;
		border-radius: 0;
	}
	.row:first-child .theme-button {
		border-top-left-radius: var(--border_radius_sm);
		border-top-right-radius: var(--border_radius_sm);
	}
	.row:last-child .theme-button {
		border-bottom-left-radius: var(--border_radius_sm);
		border-bottom-right-radius: var(--border_radius_sm);
	}
</style>
