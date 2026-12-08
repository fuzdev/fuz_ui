import type { ColorSchemePreference } from '@fuzdev/fuz_css/theme.ts';

import { create_context } from './context_helpers.ts';

/**
 * The text fuz_ui's components show on their own: control titles, accessible
 * names, option names. Content a caller passes in (a button's label, a
 * dialog's body) isn't here.
 *
 * An app in another language sets `fuz_ui_labels_context` once, at its root.
 * Every key is required, so a label fuz_ui adds is a type error where an app
 * translates, rather than English left silently on its pages. A label with a
 * value in it is a function of that value.
 */
export interface FuzUiLabels {
	/** `CopyToClipboard`'s title. */
	copy_to_clipboard: string;
	/** `PasteFromClipboard`'s title. */
	paste_from_clipboard: string;
	/** `DialogContent`'s close button, its title and accessible name. */
	close: string;
	/** `AppShell`'s sidebar, its accessible name, unless the caller passes `sidebar_label`. */
	sidebar: string;
	/** `AppShell`'s toggle title while the sidebar is hidden. */
	show_sidebar: string;
	/** `AppShell`'s toggle title while the sidebar shows. */
	hide_sidebar: string;
	/** `RadioMenu`'s default title for an option not selected. */
	select_option: (option: string) => string;
	/** `RadioMenu`'s default title for the selected option. */
	option_is_selected: (option: string) => string;
	/** `ColorSchemeInput`'s option names. */
	color_scheme: Record<ColorSchemePreference, string>;
	/** `ColorSchemeInput`'s title for a scheme not selected, given its name. */
	select_color_scheme: (scheme: string) => string;
	/** `ColorSchemeInput`'s title for the selected scheme, given its name. */
	color_scheme_is_selected: (scheme: string) => string;
}

/** fuz_ui's labels in English, what every component reads when no app sets its own. */
export const FUZ_UI_LABELS_EN: FuzUiLabels = {
	copy_to_clipboard: 'copy to clipboard',
	paste_from_clipboard: 'paste from clipboard',
	close: 'close',
	sidebar: 'sidebar',
	show_sidebar: 'show sidebar',
	hide_sidebar: 'hide sidebar',
	select_option: (option) => `select ${option}`,
	option_is_selected: (option) => `${option} is selected`,
	color_scheme: { light: 'light', dark: 'dark', auto: 'auto' },
	select_color_scheme: (scheme) => `select ${scheme} color scheme`,
	color_scheme_is_selected: (scheme) => `${scheme} color scheme is selected`
};

/**
 * The labels fuz_ui's components read, as a getter: a component calls it
 * while rendering, so a getter that reads reactive state (the app's locale)
 * swaps every label in place when that state changes. Unset, it returns
 * `FUZ_UI_LABELS_EN`.
 *
 * @example
 * ```ts
 * // the app's root layout
 * fuz_ui_labels_context.set(() => to_fuz_ui_labels(locale_state.locale));
 * ```
 */
export const fuz_ui_labels_context = create_context<() => FuzUiLabels>(
	() => () => FUZ_UI_LABELS_EN
);
