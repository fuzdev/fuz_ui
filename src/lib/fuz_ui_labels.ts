import { create_context } from './context_helpers.ts';

/**
 * The text fuz_ui's components show on their own: control titles, accessible
 * names, option names, headings, chips. Content a caller passes in (a
 * button's label, a dialog's body) isn't here, nor is what the docs render
 * from an analyzed library (names, TSDoc prose, types) or an app's tomes.
 * Covered: the clipboard buttons, `DialogContent`, `AppShell`,
 * `ColumnLayout`, `Redirect`, `RadioMenu`, `ColorSchemeInput`, `ThemeInput`,
 * `HueInput`, `Hashlink`, the context menu, and the docs system (`Docs` and
 * its navs, `DocsSearch`, `DocsPageLinks`, `DocsTertiaryNav`, `DocsFooter`,
 * `LibrarySummary`, `ApiIndex`, `ApiModule`, `ApiModulesList`,
 * `ApiDeclarationList`, `DeclarationDetail`). Left as they
 * are: `EcosystemLinks`, `EcosystemLinksPanel`, and `ProjectLinks`, the Fuz
 * ecosystem's own pages, whose project descriptions are English data;
 * `LibrarySummary`'s `npm` link and install command; code terms
 * (`bindable`, a member's modifiers, `var()`).
 *
 * Where a label has a bare form and a variant carrying more, the variant is
 * the bare key suffixed by what it adds (`contextmenu_error`, `contextmenu_error_message`).
 * The docs system's chrome is prefixed `docs_` and its API pages' `api_`. A
 * label whose value renders as markup (a link, a chip, code) takes a marker in
 * that value's place, which `split_label` splits around and `SplitLabel`
 * renders (`api_from`).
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
	/** `DocsSecondaryNav`'s accessible name. */
	secondary_nav: () => string;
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
	/** `HueInput`'s slider, its accessible name. */
	hue: () => string;
	/** `HueInput`'s visible title before its number, punctuation included. */
	hue_field: () => string;
	/** `Hashlink`'s accessible name. */
	hashlink: () => string;
	/** The context menu's accessible name. */
	contextmenu: () => string;
	/** A context menu entry's title after an activation failed with no message of its own. */
	contextmenu_error: () => string;
	/** A context menu entry's title after an activation failed, given the failure's message. */
	contextmenu_error_message: (params: { message: string }) => string;
	/** `ThemeInput`'s accessible name for a theme, given its name. */
	theme_option: (params: { theme: string }) => string;
	/** `PasteFromClipboard`'s text with no `children`. */
	paste: () => string;
	/**
	 * `Redirect`'s line with no `children`: `url` stands where the link to the
	 * target renders (see `split_label`).
	 */
	redirect_to: (params: { url: string }) => string;
	/** `ColumnLayout`'s toggle for its stacked aside, unless the caller passes `toggle_label`. */
	column_layout_toggle: () => string;

	// docs chrome
	/** `DocsSearch`'s default placeholder. */
	docs_search_placeholder: () => string;
	/** `DocsSearch`'s button that clears the query, its title and accessible name. */
	docs_search_clear: () => string;
	/**
	 * `DocsSearch`'s count of the modules found, when it counts no
	 * declarations; with them, it counts the modules with `api_module_count`
	 * and ends on `docs_search_found_declarations`.
	 */
	docs_search_found_modules: (params: { count: number }) => string;
	/** `DocsSearch`'s count of the declarations found, last in its results line. */
	docs_search_found_declarations: (params: { count: number }) => string;
	/** `DocsPageLinks`' heading and accessible name. */
	docs_page_links: () => string;
	/** `DocsTertiaryNav`'s heading over the tomes the page relates to. */
	docs_related_tomes: () => string;
	/** `DocsTertiaryNav`'s heading over the modules the page relates to. */
	docs_related_modules: () => string;
	/** `DocsTertiaryNav`'s heading over the declarations the page relates to. */
	docs_related_declarations: () => string;
	/** `DocsFooter`'s logo link title. */
	docs_source_code: () => string;
	/** `LibrarySummary`'s link to the repo. */
	docs_repo: () => string;
	/** `LibrarySummary`'s title for the version, which links to the changelog. */
	docs_version: () => string;

	// API docs
	/** A count of modules (`DocsSearch`, `ApiModule`'s directory listing). */
	api_module_count: (params: { count: number }) => string;
	/** A count of declarations (`DocsSearch`). */
	api_declaration_count: (params: { count: number }) => string;
	/** `ApiIndex`'s page title, given the package's name. */
	api_docs_title: (params: { package_name: string }) => string;
	/**
	 * `ApiIndex`'s minimal content: `tome` stands where the link to the API
	 * tome renders (see `split_label`).
	 */
	api_browse_full: (params: { tome: string }) => string;
	/** `ApiModule`'s page title, given the module's path and the package's name. */
	api_module_title: (params: { module: string; package_name: string }) => string;
	/** `ApiModule`'s name for a path that's neither a module nor a directory. */
	api_missing_module: () => string;
	/** `ApiModule`'s message for a path that's neither a module nor a directory. */
	api_module_not_found: (params: { path: string }) => string;
	/** `ApiModule`'s placeholder for searching its declarations. */
	api_search_module_placeholder: () => string;
	api_modules: () => string;
	api_declarations: () => string;
	api_re_exports: () => string;
	api_depends_on: () => string;
	api_imported_by: () => string;
	/** A star re-export: `module` stands where its module renders (see `split_label`). */
	api_everything_from: (params: { module: string }) => string;
	/** Named re-exports: `module` stands where their module renders (see `split_label`). */
	api_from: (params: { module: string }) => string;
	/** A re-export of a type only. */
	api_re_export_type: () => string;
	/** A renamed re-export, given its original name. */
	api_original_name: (params: { name: string }) => string;
	/** `ApiModulesList`'s empty search. */
	api_no_modules_match: () => string;
	/** `ApiDeclarationList` with nothing to list. */
	api_no_declarations: () => string;
	/** `ApiDeclarationList`'s empty search. */
	api_no_declarations_match: () => string;

	// `DeclarationDetail`, and a module's own doc in `ApiModule`
	api_view_source: () => string;
	/** The deprecated chip, after its warning sign. */
	api_deprecated: () => string;
	api_internal: () => string;
	/** A component that takes `children`. */
	api_accepts_children: () => string;
	/** A name that is both a value and a type. */
	api_value_and_type: () => string;
	/** An alias, given the name it aliases. */
	api_alias_of: (params: { name: string }) => string;
	/** An alias, given the name it aliases and that name's module. */
	api_alias_of_module: (params: { name: string; module: string }) => string;
	api_also_exported_from: () => string;
	api_type: () => string;
	api_default: () => string;
	api_parameters: () => string;
	api_returns: () => string;
	api_props: () => string;
	api_css_custom_properties: () => string;
	/**
	 * The note on inferred CSS custom properties: each value stands where its
	 * markup renders (see `split_label`), `inferred` the chip and the others
	 * code.
	 */
	api_css_inferred_note: (params: {
		inferred: string;
		var_fallback: string;
		property_rule: string;
		cssprop_tag: string;
	}) => string;
	/** The chip on a CSS custom property found without `@cssprop`. */
	api_inferred: () => string;
	api_syntax: () => string;
	api_fallback: () => string;
	/** A CSS fallback of nothing, `var(--a,)`. */
	api_empty: () => string;
	api_overloads: () => string;
	api_external_types: () => string;
	api_generics: () => string;
	api_constraint: () => string;
	api_inheritance: () => string;
	api_extends: () => string;
	api_implements: () => string;
	api_throws: () => string;
	api_mutates: () => string;
	api_since: () => string;
	api_members: () => string;
	api_examples: () => string;
	api_see_also: () => string;
	/** A field's hashlink, its accessible name, given the field's fragment. */
	api_field_hashlink: (params: { fragment: string }) => string;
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
	secondary_nav: () => 'Secondary nav',
	select_option: ({ option }) => `select ${option}`,
	option_is_selected: ({ option }) => `${option} is selected`,
	color_scheme_light: () => 'light',
	color_scheme_dark: () => 'dark',
	color_scheme_auto: () => 'auto',
	select_color_scheme: ({ scheme }) => `select ${scheme} color scheme`,
	color_scheme_is_selected: ({ scheme }) => `${scheme} color scheme is selected`,
	hue: () => 'hue',
	hue_field: () => 'hue:',
	hashlink: () => 'link to this section',
	contextmenu: () => 'context menu',
	contextmenu_error: () => 'Error',
	contextmenu_error_message: ({ message }) => `Error: ${message}`,
	theme_option: ({ theme }) => `${theme} theme`,
	paste: () => 'paste',
	redirect_to: ({ url }) => `redirect to ${url}`,
	column_layout_toggle: () => 'menu',

	docs_search_placeholder: () => 'search modules and declarations...',
	docs_search_clear: () => 'clear search',
	docs_search_found_modules: ({ count }) =>
		count === 1 ? '1 module found' : `${count} modules found`,
	docs_search_found_declarations: ({ count }) =>
		count === 1 ? '1 declaration found' : `${count} declarations found`,
	docs_page_links: () => 'on this page',
	docs_related_tomes: () => 'related tomes',
	docs_related_modules: () => 'related modules',
	docs_related_declarations: () => 'related declarations',
	docs_source_code: () => 'source code',
	docs_repo: () => 'repo',
	docs_version: () => 'version',

	api_module_count: ({ count }) => (count === 1 ? '1 module' : `${count} modules`),
	api_declaration_count: ({ count }) => (count === 1 ? '1 declaration' : `${count} declarations`),
	api_docs_title: ({ package_name }) => `API docs - ${package_name}`,
	api_browse_full: ({ tome }) => `Browse the full ${tome} docs.`,
	api_module_title: ({ module, package_name }) => `${module} - API docs - ${package_name}`,
	api_missing_module: () => '[missing module]',
	api_module_not_found: ({ path }) => `Module not found: ${path}`,
	api_search_module_placeholder: () => 'search declarations in this module...',
	api_modules: () => 'Modules',
	api_declarations: () => 'Declarations',
	api_re_exports: () => 'Re-exports',
	api_depends_on: () => 'Depends on',
	api_imported_by: () => 'Imported by',
	api_everything_from: ({ module }) => `everything from ${module}`,
	api_from: ({ module }) => `from ${module}`,
	api_re_export_type: () => 'type',
	api_original_name: ({ name }) => `${name} as`,
	api_no_modules_match: () => 'No modules match your search.',
	api_no_declarations: () => 'No declarations.',
	api_no_declarations_match: () => 'No declarations match your search.',

	api_view_source: () => 'view source',
	api_deprecated: () => 'deprecated',
	api_internal: () => 'internal',
	api_accepts_children: () => 'accepts children',
	api_value_and_type: () => 'value + type',
	api_alias_of: ({ name }) => `alias of ${name}`,
	api_alias_of_module: ({ name, module }) => `alias of ${name} in ${module}`,
	api_also_exported_from: () => 'also exported from',
	api_type: () => 'type',
	api_default: () => 'default',
	api_parameters: () => 'parameters',
	api_returns: () => 'returns',
	api_props: () => 'props',
	api_css_custom_properties: () => 'CSS custom properties',
	api_css_inferred_note: ({ inferred, var_fallback, property_rule, cssprop_tag }) =>
		`Properties marked ${inferred} are found by their ${var_fallback} fallback or ${property_rule} rule, not documented with ${cssprop_tag}.`,
	api_inferred: () => 'inferred',
	api_syntax: () => 'syntax',
	api_fallback: () => 'fallback',
	api_empty: () => 'empty',
	api_overloads: () => 'overloads',
	api_external_types: () => 'external types',
	api_generics: () => 'generics',
	api_constraint: () => 'constraint',
	api_inheritance: () => 'inheritance',
	api_extends: () => 'extends:',
	api_implements: () => 'implements:',
	api_throws: () => 'throws',
	api_mutates: () => 'mutates',
	api_since: () => 'since',
	api_members: () => 'members',
	api_examples: () => 'examples',
	api_see_also: () => 'see also',
	api_field_hashlink: ({ fragment }) => `link to ${fragment}`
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

/** A piece of a split label: its text, or the name of a slot a component fills with markup. */
export type LabelPiece<T extends string = string> =
	{ text: string; slot?: undefined } | { text?: undefined; slot: T };

const LABEL_SLOT_MARK = '\u0000';

/**
 * Splits a label around values a component renders as markup of its own (a
 * link, a chip, code), which a label's string can't carry: calls `label` with
 * a marker in each slot's place, so the pieces come back in the order the
 * label's language puts them. A slot the label's text leaves out, or whose
 * marker it alters, is missing from the pieces; a slot it repeats comes back
 * each time.
 *
 * @param label - a label whose values are the slots, such as `api_from`
 * @param slots - the slot names, the label's value names
 * @returns the text between the slots, and each slot by name, in order
 */
export const split_label = <T extends string>(
	label: (params: Record<T, string>) => string,
	slots: ReadonlyArray<T>
): Array<LabelPiece<T>> => {
	const params = {} as Record<T, string>;
	for (const slot of slots) params[slot] = LABEL_SLOT_MARK + slot + LABEL_SLOT_MARK;
	const parts = label(params).split(LABEL_SLOT_MARK);
	const pieces: Array<LabelPiece<T>> = [];
	for (let i = 0; i < parts.length; i++) {
		const part = parts[i]!;
		// the marks pair up, so the odd parts are the slot names between them
		if (i % 2 === 1) {
			if ((slots as ReadonlyArray<string>).includes(part)) pieces.push({ slot: part as T });
		} else if (part) {
			pieces.push({ text: part });
		}
	}
	return pieces;
};
