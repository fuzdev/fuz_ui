import { create_texts, define_texts, type Texts } from '@fuzdev/fuz_util/texts.ts';

import { create_context } from './context_helpers.ts';

/**
 * The English of the texts fuz_ui's components show on their own: tooltips, accessible
 * names, headings, chips. What a caller passes in isn't here, nor what the docs render from
 * an analyzed library or an app's tomes.
 *
 * An app adds its languages with the `extend_texts` of fuz_util's `create_text_definers`,
 * reads the result through `create_texts`, and sets that as `fuz_ui_texts_context` at its
 * root. `extend_texts` requires every key, `null` for a text not yet translated, so a text
 * that fuz_ui adds is a type error in the app and not English left on its pages.
 *
 * Some text isn't in the set and stays English: that of `EcosystemLinks`,
 * `EcosystemLinksPanel`, and `ProjectLinks`, `LibrarySummary`'s `npm` link and install
 * command, and code terms like `bindable`.
 *
 * A variant that carries more than a bare text has the bare text's key and a suffix
 * (`contextmenu_error`, `contextmenu_error_message`). The keys of the docs start with `docs_`,
 * except `primary_nav` and `secondary_nav`, and those of the API pages with `api_`. An `api_` key
 * with no comment is a heading or label in `ApiModule` or `DeclarationDetail`. A value that renders
 * as markup (a link, a chip, code) is still a placeholder in the text, which `SplitText` renders
 * around it (`api_from`).
 */
export const FUZ_UI_TEXT_SET = define_texts({
	/** `CopyToClipboard`'s tooltip, and its name without `children`. */
	copy_to_clipboard: { en: 'copy to clipboard' },
	/** `PasteFromClipboard`'s tooltip. */
	paste_from_clipboard: { en: 'paste from clipboard' },
	/**
	 * `DialogContent`'s close button, its accessible name, and `Tab`'s, its tooltip and name,
	 * without a `close_label`.
	 */
	close: { en: 'close' },
	/**
	 * `ConfirmButton`'s confirm button, its tooltip and name, given neither a `title` nor a
	 * `label`.
	 */
	confirm: { en: 'confirm' },
	/**
	 * `ConfirmButton`'s confirm button, its tooltip and name, given the `title`, or the
	 * `label` without one.
	 */
	confirm_action: { en: 'confirm {title}' },
	/** `AppShell`'s sidebar, its accessible name, unless the caller passes `sidebar_label`. */
	sidebar: { en: 'sidebar' },
	/** `AppShell`'s toggle tooltip while the sidebar is hidden. */
	show_sidebar: { en: 'show sidebar' },
	/** `AppShell`'s toggle tooltip while the sidebar shows. */
	hide_sidebar: { en: 'hide sidebar' },
	/** `Docs`' tome menu, its accessible name as the sidebar. */
	docs_menu: { en: 'docs menu' },
	/** `Docs`' button that opens the tome menu on narrow screens. */
	docs_menu_toggle: { en: 'menu' },
	/** `DocsPrimaryNav`'s accessible name. */
	primary_nav: { en: 'Primary nav' },
	/** `DocsSecondaryNav`'s accessible name. */
	secondary_nav: { en: 'Secondary nav' },
	/** `RadioMenu`'s default title for an option not selected, given its label. */
	select_option: { en: 'select {option}' },
	/** `RadioMenu`'s default title for the selected option, given its label. */
	option_is_selected: { en: '{option} is selected' },
	/** `ColorSchemeInput`'s name for the light scheme. */
	color_scheme_light: { en: 'light' },
	/** `ColorSchemeInput`'s name for the dark scheme. */
	color_scheme_dark: { en: 'dark' },
	/** `ColorSchemeInput`'s name for following the OS. */
	color_scheme_auto: { en: 'auto' },
	/** `ColorSchemeInput`'s title for a scheme not selected, given its name. */
	select_color_scheme: { en: 'select {scheme} color scheme' },
	/** `ColorSchemeInput`'s title for the selected scheme, given its name. */
	color_scheme_is_selected: { en: '{scheme} color scheme is selected' },
	/** `ContrastInput`'s name for the theme's own contrast. */
	contrast_default: { en: 'default' },
	/** `ContrastInput`'s name for high contrast. */
	contrast_high: { en: 'high' },
	/** `ContrastInput`'s title for a contrast not selected, given its name. */
	select_contrast: { en: 'select {contrast} contrast' },
	/** `ContrastInput`'s title for the selected contrast, given its name. */
	contrast_is_selected: { en: '{contrast} contrast is selected' },
	/** `HueInput`'s slider, its accessible name. */
	hue: { en: 'hue' },
	/** `HueInput`'s visible title before its number, punctuation included. */
	hue_field: { en: 'hue:' },
	/** `Hashlink`'s accessible name. */
	hashlink: { en: 'link to this section' },
	/** The context menu's accessible name. */
	contextmenu: { en: 'context menu' },
	/** A context menu entry's title after an activation failed with no message of its own. */
	contextmenu_error: { en: 'Error' },
	/** A context menu entry's title after an activation failed, given the failure's message. */
	contextmenu_error_message: { en: 'Error: {message}' },
	/** `ContextmenuCopyEntry`'s label, unless the caller passes `label`. */
	contextmenu_copy: { en: 'copy' },
	/** `ContextmenuCopyEntry`'s message when its write after a load was refused. */
	contextmenu_copy_again: { en: 'loaded — copy again' },
	/** `ContextmenuToggleEntry`'s text, given its label; its checked state is announced. */
	contextmenu_enabled: { en: '{label} enabled' },
	/** `ThemeInput`'s accessible name for a theme, given its name. */
	theme_option: { en: '{theme} theme' },
	/** `PasteFromClipboard`'s text with no `children`. */
	paste: { en: 'paste' },
	/**
	 * `Redirect`'s line with no `children`: `url` stands where the link to the
	 * target renders (see `split_text`).
	 */
	redirect_to: { en: 'redirect to {url}' },
	/** `ColumnLayout`'s toggle for its stacked aside, unless the caller passes `toggle_label`. */
	column_layout_toggle: { en: 'menu' },
	// docs chrome
	/** `DocsSearch`'s default placeholder. */
	docs_search_placeholder: { en: 'search modules and declarations...' },
	/** `DocsSearch`'s button that clears the query, its tooltip and accessible name. */
	docs_search_clear: { en: 'clear search' },
	/**
	 * `DocsSearch`'s count of the modules found, when it counts no
	 * declarations; with them, it counts the modules with `api_module_count`
	 * and ends on `docs_search_found_declarations`.
	 */
	docs_search_found_modules: {
		en: { one: '{count} module found', other: '{count} modules found' }
	},
	/** `DocsSearch`'s count of the declarations found, last in its results line. */
	docs_search_found_declarations: {
		en: { one: '{count} declaration found', other: '{count} declarations found' }
	},
	/** `DocsPageLinks`' heading and accessible name. */
	docs_page_links: { en: 'on this page' },
	/** `DocsTertiaryNav`'s heading over the tomes the page relates to. */
	docs_related_tomes: { en: 'related tomes' },
	/** `DocsTertiaryNav`'s heading over the modules the page relates to. */
	docs_related_modules: { en: 'related modules' },
	/** `DocsTertiaryNav`'s heading over the declarations the page relates to. */
	docs_related_declarations: { en: 'related declarations' },
	/** `DocsFooter`'s logo link title. */
	docs_source_code: { en: 'source code' },
	/** `LibrarySummary`'s link to the repo. */
	docs_repo: { en: 'repo' },
	/** `LibrarySummary`'s title for the version, which links to the changelog. */
	docs_version: { en: 'version' },
	// API docs
	/** A count of modules (`DocsSearch`, `ApiModule`'s directory listing). */
	api_module_count: { en: { one: '{count} module', other: '{count} modules' } },
	/** A count of declarations (`DocsSearch`). */
	api_declaration_count: { en: { one: '{count} declaration', other: '{count} declarations' } },
	/** `ApiIndex`'s page title, given the package's name. */
	api_docs_title: { en: 'API docs - {package_name}' },
	/**
	 * `ApiIndex`'s minimal content: `tome` stands where the link to the API
	 * tome renders (see `split_text`).
	 */
	api_browse_full: { en: 'Browse the full {tome} docs.' },
	/** `ApiModule`'s page title, given the module's path and the package's name. */
	api_module_title: { en: '{module} - API docs - {package_name}' },
	/** `ApiModule`'s name for a path that's neither a module nor a directory. */
	api_missing_module: { en: '[missing module]' },
	/** `ApiModule`'s message for a path that's neither a module nor a directory. */
	api_module_not_found: { en: 'Module not found: {path}' },
	/** `ApiModule`'s placeholder for searching its declarations. */
	api_search_module_placeholder: { en: 'search declarations in this module...' },
	/** `ApiModulesList`'s heading. */
	api_modules: { en: 'Modules' },
	api_declarations: { en: 'Declarations' },
	api_re_exports: { en: 'Re-exports' },
	api_depends_on: { en: 'Depends on' },
	api_imported_by: { en: 'Imported by' },
	/** A star re-export: `module` stands where its module renders (see `split_text`). */
	api_everything_from: { en: 'everything from {module}' },
	/** Named re-exports: `module` stands where their module renders (see `split_text`). */
	api_from: { en: 'from {module}' },
	/** A re-export of a type only. */
	api_re_export_type: { en: 'type' },
	/** A renamed re-export, given its original name. */
	api_original_name: { en: '{name} as' },
	/** `ApiModulesList`'s empty search. */
	api_no_modules_match: { en: 'No modules match your search.' },
	/** `ApiDeclarationList` with nothing to list. */
	api_no_declarations: { en: 'No declarations.' },
	/** `ApiDeclarationList`'s empty search. */
	api_no_declarations_match: { en: 'No declarations match your search.' },
	// `DeclarationDetail`, and a module's own doc in `ApiModule`
	api_view_source: { en: 'view source' },
	/** The deprecated chip, after its warning sign. */
	api_deprecated: { en: 'deprecated' },
	/** The chip on a module, declaration, prop, or member marked internal. */
	api_internal: { en: 'internal' },
	/** A component that takes `children`. */
	api_accepts_children: { en: 'accepts children' },
	/** A name that is both a value and a type. */
	api_value_and_type: { en: 'value + type' },
	/** An alias, given the name it aliases. */
	api_alias_of: { en: 'alias of {name}' },
	/** An alias, given the name it aliases and that name's module. */
	api_alias_of_module: { en: 'alias of {name} in {module}' },
	api_also_exported_from: { en: 'also exported from' },
	/** Before the type of a variable or type alias. */
	api_type: { en: 'type' },
	/** Before a default value, or a type parameter's default type. */
	api_default: { en: 'default' },
	api_parameters: { en: 'parameters' },
	api_returns: { en: 'returns' },
	api_props: { en: 'props' },
	api_css_custom_properties: { en: 'CSS custom properties' },
	/**
	 * The note on inferred CSS custom properties: each value stands where its
	 * markup renders (see `split_text`), `inferred` the chip and `cssprop_tag`
	 * code.
	 */
	api_css_inferred_note: {
		en: "Properties marked {inferred} are read from the component's styles, not documented with {cssprop_tag}."
	},
	/** The chip on a CSS custom property found without `@cssprop`. */
	api_inferred: { en: 'inferred' },
	/**
	 * The chip on a documented CSS custom property the component also sets
	 * itself, and the label of the list of undocumented ones.
	 */
	api_css_local: { en: 'local' },
	/**
	 * The note on local CSS custom properties, `local` standing where the chip
	 * renders (see `split_text`).
	 */
	api_css_local_note: {
		en: 'Properties marked {local} are set by the component itself, so a value from an ancestor is shadowed where the component sets it.'
	},
	/** The chip on a CSS custom property an `@property` rule registers. */
	api_css_registered: { en: 'registered' },
	/**
	 * The note on registered CSS custom properties: `registered` stands where
	 * the chip renders and `property_rule` where the code does (see
	 * `split_text`).
	 */
	api_css_registered_note: {
		en: 'Properties marked {registered} are registered by an {property_rule} rule, which gives them a type and applies to the whole page.'
	},
	/**
	 * The label of the list of a design system's shared style hooks a
	 * component reads (`css_vocabulary_context`).
	 */
	api_css_shared_hooks: { en: 'shared hooks' },
	/**
	 * The label of the list of a design system's theme tokens a component
	 * reads (`css_vocabulary_context`).
	 */
	api_css_tokens: { en: 'tokens' },
	/**
	 * The label of the list of CSS custom properties a component reads that
	 * are neither hooks nor in the design system's vocabulary, like an own
	 * name read only inside another read's fallback; every non-hook read
	 * when `css_vocabulary_context` is `null`.
	 */
	api_css_reads: { en: 'reads' },
	/** Before a CSS custom property's syntax, like `<length>`. */
	api_syntax: { en: 'syntax' },
	/** Before a CSS custom property's fallback, `b` in `var(--a, b)`. */
	api_fallback: { en: 'fallback' },
	/** A CSS fallback of nothing, `var(--a,)`. */
	api_empty: { en: 'empty' },
	api_overloads: { en: 'overloads' },
	api_external_types: { en: 'external types' },
	api_generics: { en: 'generics' },
	/** Before what a type parameter `extends`. */
	api_constraint: { en: 'constraint' },
	api_inheritance: { en: 'inheritance' },
	/** Before the types a declaration extends, punctuation included. */
	api_extends: { en: 'extends:' },
	/** Before the types a class implements, punctuation included. */
	api_implements: { en: 'implements:' },
	api_throws: { en: 'throws' },
	api_mutates: { en: 'mutates' },
	/** Before the version that added something. */
	api_since: { en: 'since' },
	api_members: { en: 'members' },
	api_examples: { en: 'examples' },
	api_see_also: { en: 'see also' },
	/** A field's hashlink, its accessible name, given the field's fragment. */
	api_field_hashlink: { en: 'link to {fragment}' }
});

/**
 * The texts fuz_ui's components read: each a function, of nothing
 * (`close()`) or of one object of named values (`select_option({option})`),
 * so a text passed around or destructured still reads the current locale
 * when called.
 */
export type FuzUiTexts = Texts<typeof FUZ_UI_TEXT_SET>;

/** fuz_ui's texts in English, what its components read when no app sets the context. */
export const FUZ_UI_TEXTS_EN: FuzUiTexts = create_texts(FUZ_UI_TEXT_SET);

const get_texts_en = (): FuzUiTexts => FUZ_UI_TEXTS_EN;

/**
 * The texts fuz_ui's components read, as a getter: a component calls it
 * while rendering, so a getter that reads reactive state (the app's locale)
 * swaps every text in place when that state changes. Unset, it returns
 * `FUZ_UI_TEXTS_EN`.
 *
 * @example
 * ```ts
 * // the app's root layout: fuz_ui's texts with the app's languages added,
 * // each text reading the app's locale when called
 * const texts = create_texts(extend_texts(FUZ_UI_TEXT_SET, translations), () => text_context);
 * fuz_ui_texts_context.set(() => texts);
 * ```
 */
export const fuz_ui_texts_context = create_context<() => FuzUiTexts>(() => get_texts_en);
