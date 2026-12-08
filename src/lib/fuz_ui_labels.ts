import { create_context } from './context_helpers.ts';

/**
 * The text fuz_ui's components show on their own: control titles, accessible
 * names, option names. Content a caller passes in (a button's label, a
 * dialog's body) isn't here. Covered: the clipboard buttons, `DialogContent`,
 * `AppShell`, `RadioMenu`, `ColorSchemeInput`, `HueInput`, `Hashlink`, the
 * context menu, and `Docs`' own chrome (its menu and primary nav). Not yet:
 * the docs and API content components (`DocsSearch`, `DocsPageLinks`,
 * `DocsTertiaryNav`, `ApiModule`, `DeclarationDetail`, and the rest), which
 * still show English.
 *
 * Where a label has a bare form and a variant carrying more, the variant is
 * the bare key suffixed by what it adds (`contextmenu_error`, `contextmenu_error_message`).
 *
 * An app in another language sets `fuz_ui_labels_context` once, at its root.
 * Every key is required, so a label fuz_ui adds is a type error where an app
 * translates, rather than English left silently on its pages.
 *
 * Every label is a function, the shape message tools compile to: one with no
 * value in it takes nothing (`close()`), one with values takes one object of
 * named values (`select_option({option})`). So an app's compiled messages,
 * with the same keys and placeholder names, satisfy the type as they are, and
 * a label passed around or destructured still reads the current locale when
 * called, where a copied string or getter would keep the old one.
 */
export interface FuzUiLabels {
	/** `CopyToClipboard`'s title. */
	copy_to_clipboard: () => string;
	/** `PasteFromClipboard`'s title. */
	paste_from_clipboard: () => string;
	/** `DialogContent`'s close button, its title and accessible name. */
	close: () => string;
	/** `AppShell`'s sidebar, its accessible name, unless the caller passes `sidebar_label`. */
	sidebar: () => string;
	/** `AppShell`'s toggle title while the sidebar is hidden. */
	show_sidebar: () => string;
	/** `AppShell`'s toggle title while the sidebar shows. */
	hide_sidebar: () => string;
	/** `Docs`' tome menu, its accessible name as the sidebar. */
	docs_menu: () => string;
	/** `Docs`' button that opens the tome menu on narrow screens. */
	docs_menu_toggle: () => string;
	/** `DocsPrimaryNav`'s accessible name. */
	primary_nav: () => string;
	/** `RadioMenu`'s default title for an option not selected, given its label. */
	select_option: (params: { option: string }) => string;
	/** `RadioMenu`'s default title for the selected option, given its label. */
	option_is_selected: (params: { option: string }) => string;
	/** `ColorSchemeInput`'s name for the light scheme. */
	color_scheme_light: () => string;
	/** `ColorSchemeInput`'s name for the dark scheme. */
	color_scheme_dark: () => string;
	/** `ColorSchemeInput`'s name for following the OS. */
	color_scheme_auto: () => string;
	/** `ColorSchemeInput`'s title for a scheme not selected, given its name. */
	select_color_scheme: (params: { scheme: string }) => string;
	/** `ColorSchemeInput`'s title for the selected scheme, given its name. */
	color_scheme_is_selected: (params: { scheme: string }) => string;
	/** `HueInput`'s field name, its accessible name and visible title. */
	hue: () => string;
	/** `Hashlink`'s accessible name. */
	hashlink: () => string;
	/** The context menu's accessible name. */
	contextmenu: () => string;
	/** A context menu entry's title after an activation failed with no message of its own. */
	contextmenu_error: () => string;
	/** A context menu entry's title after an activation failed, given the failure's message. */
	contextmenu_error_message: (params: { message: string }) => string;
}

/** fuz_ui's labels in English, what every component reads when no app sets its own. */
export const FUZ_UI_LABELS_EN: FuzUiLabels = {
	copy_to_clipboard: () => 'copy to clipboard',
	paste_from_clipboard: () => 'paste from clipboard',
	close: () => 'close',
	sidebar: () => 'sidebar',
	show_sidebar: () => 'show sidebar',
	hide_sidebar: () => 'hide sidebar',
	docs_menu: () => 'docs menu',
	docs_menu_toggle: () => 'menu',
	primary_nav: () => 'Primary nav',
	select_option: ({ option }) => `select ${option}`,
	option_is_selected: ({ option }) => `${option} is selected`,
	color_scheme_light: () => 'light',
	color_scheme_dark: () => 'dark',
	color_scheme_auto: () => 'auto',
	select_color_scheme: ({ scheme }) => `select ${scheme} color scheme`,
	color_scheme_is_selected: ({ scheme }) => `${scheme} color scheme is selected`,
	hue: () => 'hue',
	hashlink: () => 'hashlink',
	contextmenu: () => 'context menu',
	contextmenu_error: () => 'Error',
	contextmenu_error_message: ({ message }) => `Error: ${message}`
};

const get_labels_en = (): FuzUiLabels => FUZ_UI_LABELS_EN;

/**
 * The labels fuz_ui's components read, as a getter: a component calls it
 * while rendering, so a getter that reads reactive state (the app's locale)
 * swaps every label in place when that state changes. Unset, it returns
 * `FUZ_UI_LABELS_EN`.
 *
 * @example
 * ```ts
 * // the app's root layout: one labels object per locale, swapped whole
 * fuz_ui_labels_context.set(() => fuz_ui_labels_by_locale[locale_state.locale]);
 * // or one object of functions that read the locale, such as compiled messages
 * fuz_ui_labels_context.set(() => fuz_ui_label_messages);
 * ```
 */
export const fuz_ui_labels_context = create_context<() => FuzUiLabels>(() => get_labels_en);
