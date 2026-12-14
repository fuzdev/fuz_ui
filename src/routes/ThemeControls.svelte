<script lang="ts">
	import type { Theme } from '@fuzdev/fuz_css/variable.ts';

	import ColorSchemeInput from '#lib/ColorSchemeInput.svelte';
	import ContrastInput from '#lib/ContrastInput.svelte';
	import ThemeInput from '#lib/ThemeInput.svelte';
	import { theme_state_context } from '#lib/theme_state.svelte.ts';

	import { lazy_themes, load_lazy_theme } from './lazy_themes.svelte.ts';

	/**
	 * The docs' controls for the whole site's contrast, color scheme, and theme,
	 * over `theme_state`.
	 *
	 * @module
	 */

	const {
		onedit
	}: {
		/** Adds an edit button to each theme, called with the loaded theme. */
		onedit?: (theme: Theme) => void;
	} = $props();

	const get_theme_state = theme_state_context.get();
	const theme_state = $derived(get_theme_state());

	// shown as picked while it loads, and the latest one wins
	let pending: Theme | null = $state.raw(null);

	const select_theme = async (picked: Theme): Promise<void> => {
		pending = picked;
		try {
			const theme = await load_lazy_theme(picked);
			if (pending === picked) theme_state.theme = theme;
		} finally {
			if (pending === picked) pending = null;
		}
	};
</script>

<div class="row_wrap justify-content:center align-items:flex-start gap_lg mb_flow">
	<div>
		<div class="title text-align:center pb_xs3">Contrast</div>
		<ContrastInput />
	</div>
	<div>
		<div class="title text-align:center pb_xs3">Color scheme</div>
		<ColorSchemeInput />
	</div>
</div>
<div class="width_atmost_sm mx_auto mb_flow">
	<div class="title text-align:center pb_xs3">Theme</div>
	<ThemeInput
		themes={lazy_themes}
		selected_theme={{ theme: pending ?? theme_state.theme }}
		select={(theme) => void select_theme(theme)}
		enable_editing={!!onedit}
		onedit={async (theme) => onedit?.(await load_lazy_theme(theme))}
	/>
</div>
