<script lang="ts">
	import { swallow } from '@fuzdev/fuz_util/dom.ts';
	import type { Theme } from '@fuzdev/fuz_css/variable.ts';
	import { default_themes } from '@fuzdev/fuz_css/themes.ts';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import { theme_state_context } from './theme_state.svelte.ts';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';

	const get_theme_state = theme_state_context.get();

	const {
		selected_theme = get_theme_state(),
		themes = default_themes,
		enable_editing = false,
		select = (theme) => {
			selected_theme.theme = theme;
		},
		onselect,
		onedit,
		...rest
	}: SvelteHTMLElements['menu'] & {
		/**
		 * The object whose `theme` is read and set. Defaults to the `ThemeState` in
		 * `theme_state_context`, which has to be set even when this is given (`ThemeRoot` sets it).
		 */
		selected_theme?: { theme: Theme };
		/**
		 * The themes on offer, each with a name of its own. The default is fuz_css's
		 * `default_themes`. An app that gives `ThemeRoot` its own `themes` passes them here too.
		 */
		themes?: Array<Theme>;
		/** Whether each theme gets a button that calls `onedit`. */
		enable_editing?: boolean;
		/**
		 * Selects a clicked theme. The default sets it on `selected_theme`. `null` selects nothing,
		 * and `onselect` is still called. Returning `false` skips `onselect`.
		 */
		select?: ((theme: Theme) => void | boolean) | null;
		onselect?: (theme: Theme) => void;
		onedit?: (theme: Theme) => void;
	} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());
</script>

<menu {...rest} class={['theme-input unstyled', rest.class]}>
	{#each themes as theme (theme.name)}
		<!-- TODO @many proper equality check, won't work when we allow editing, need an id or unique names and a deep equality check -->
		{@const selected = theme.name === selected_theme.theme.name}
		<li class="row" role="none">
			<button
				type="button"
				class={['theme-button palette_a', { selected }]}
				role="menuitemradio"
				aria-label={texts.theme_option({ theme: theme.name })}
				aria-checked={selected}
				onclick={(e) => {
					swallow(e);
					if (select?.(theme) !== false) {
						onselect?.(theme);
					}
				}}
			>
				{theme.name}
			</button>
			{#if enable_editing}
				<button
					type="button"
					class="icon_button plain ml_sm"
					onclick={(e) => {
						swallow(e);
						onedit?.(theme);
					}}
				>
					•••
				</button>
			{/if}
		</li>
	{/each}
</menu>

<style>
	.theme-button {
		flex: 1;
		border-radius: 0;
	}
	li:first-child .theme-button {
		border-top-left-radius: var(--border_radius_sm);
		border-top-right-radius: var(--border_radius_sm);
	}
	li:last-child .theme-button {
		border-bottom-left-radius: var(--border_radius_sm);
		border-bottom-right-radius: var(--border_radius_sm);
	}
</style>
