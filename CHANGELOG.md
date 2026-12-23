# @fuzdev/fuz_ui

## 0.246.0

### Minor Changes

- feat: `ConfirmButton`'s confirm button uses the `label` when there's no `title`, "confirm log out" for `label="log out"`, so a `title` that repeats the `label` can go ([8825bfd](https://github.com/fuzdev/fuz_ui/commit/8825bfd))
- Update dependencies (BREAKING CHANGES) ([e23bfdd](https://github.com/fuzdev/fuz_ui/commit/e23bfdd))
  
  Breaking dependency changes:
  - svelte-docinfo: 0.23.0 → 0.24.0 (minor)
  - @fuzdev/fuz_util: 0.87.0 → 0.89.0 (minor)
  - @fuzdev/fuz_css: 0.88.0 → 0.89.0 (minor)
  - @fuzdev/mdz: 0.14.0 → 0.15.0 (minor)
  - @fuzdev/fuz_code: 0.62.0 → 0.63.0 (minor)
  - @fuzdev/gro: 0.242.0 → 0.248.0 (minor)
- break: `MenuLink` with `selected={false}` has no `aria-current` on its own page, where it used to keep `aria-current="page"` ([c320499](https://github.com/fuzdev/fuz_ui/commit/c320499))
- feat: `Tabs` and `Tab`, a bar of links between routes in a plain `<nav>`: one row that scrolls sideways and fades the edge that hides tabs, with the selected tab scrolled into view, a tooltip for a name cut short, and optionally an italic preview tab and a close button on each, whose focus goes to a neighboring tab when the tab closes ([e8c6c81](https://github.com/fuzdev/fuz_ui/commit/e8c6c81))
- feat: `get_local_storage` in `storage.ts` answers `localStorage`, or `null` on the server or when the browser blocks storage, and `save_to_storage` no longer throws when it's blocked ([f3664fa](https://github.com/fuzdev/fuz_ui/commit/f3664fa))

### Patch Changes

- fix: a contextmenu no longer opens with only "copy text", so selected text over an element with no entries gets the browser's menu ([ed62421](https://github.com/fuzdev/fuz_ui/commit/ed62421))
- fix: `ContextmenuCopyEntry` keeps the menu open and marks the entry failed when the browser refuses the write, instead of closing as if it copied ([ed62421](https://github.com/fuzdev/fuz_ui/commit/ed62421))
- fix: a contextmenu entry stops showing a failure when a retry succeeds, `ContextmenuState.error` clears on a retry and on close, and a run still pending when the menu reopens or its entry runs again no longer acts on the menu ([ed62421](https://github.com/fuzdev/fuz_ui/commit/ed62421))
- fix: `ContextmenuLinkEntry` treats only a link to another origin as external, so `#x`, `?q`, `x/y`, and `mailto:` get no `external_rel` and the plain link icon ([ed62421](https://github.com/fuzdev/fuz_ui/commit/ed62421))
- fix: `ContextmenuRootForSafariCompatibility` lets the browser's menu show after a longpress that opened nothing ([ed62421](https://github.com/fuzdev/fuz_ui/commit/ed62421))
- fix: `Dialog`'s `onbeforeclose` can refuse Escape every time, where the browser used to close the dialog on a second one. With `onbeforeclose` the dialog takes the key itself, so in Chromium an Escape in a search field asks to close instead of clearing the field ([ed62421](https://github.com/fuzdev/fuz_ui/commit/ed62421))
- fix: canceling a file picker inside a `Dialog` no longer closes the dialog ([ed62421](https://github.com/fuzdev/fuz_ui/commit/ed62421))
- fix: `Dialog` calls `onclose` when the browser closes it, as for the submit of a `<form method="dialog">`, so `show` no longer stays `true` over a closed dialog ([ed62421](https://github.com/fuzdev/fuz_ui/commit/ed62421))
- fix: a press outside a `Dialog` rendered inside a `.pane` closes it ([ed62421](https://github.com/fuzdev/fuz_ui/commit/ed62421))
- fix: `intersect` reports the newest of several changes delivered together, stays off after `count` is reached or `disconnect` is called until its `count` or `options` change or it's disabled and enabled again, calls `ondisconnect` when its params turn nullish, and follows a new `root` of the same element class ([ed62421](https://github.com/fuzdev/fuz_ui/commit/ed62421))
- fix: `PopoverButton` keeps the `position`, `align`, or `disabled` its `popover`'s owner sets later, where a change to another of its props used to reset it. A prop that is set wins over what the owner sets, so the popover of a disabled button can't be enabled ([ed62421](https://github.com/fuzdev/fuz_ui/commit/ed62421))
- fix: declare `svelte-docinfo` as an optional peer dependency at `>=0.23.0`, so npm reports an older one at install. The API docs components have needed 0.23.0 since 0.244.0, and an app with an older one failed to build with a missing `groupCssCustomProperties` export ([5477128](https://github.com/fuzdev/fuz_ui/commit/5477128))

## 0.245.0

### Minor Changes

- break: requires `@fuzdev/fuz_css` 0.88.0, for `color_scheme_preferences`, `parse_color_scheme_preference`, `to_wire_theme`, and a `render_theme_style` that renders a `ResolvedTheme` passed alone ([4ed0d58](https://github.com/fuzdev/fuz_ui/commit/4ed0d58))
  
  A saved custom theme carrying `scheme: 'dual'`, which fuz_css 0.88.0 no longer accepts, loads as the fallback theme: a theme with both color schemes has no `scheme`. Every other saved theme, color scheme, and contrast loads as before.
- feat: add tooltips, and move `Popover` to the top layer ([3576fb3](https://github.com/fuzdev/fuz_ui/commit/3576fb3))
  
  - `tooltip(text, options?)` in `tooltip_state.svelte.ts` gives any element a tooltip, as props to spread on it (`<button {...tooltip('copy')}>`): shown on mouse or pen hover after a delay and on keyboard focus at once, hidden by leaving, blur, Escape, or pressing the element, and one at a time across the page. Inside a popover one Escape closes both. The text goes on the element as `aria-description`, or as `aria-label` with `label: true`, the form for an icon-only button in place of a `title`, so it's in the server render
  - `TooltipState` and the `Tooltip` component are the pieces beneath it, for content with formatting
  - `place_at_anchor` in `anchor_placement.ts` is the shared placement: it shows an element as a `popover="manual"` and holds it `fixed` against an anchor, following it every frame. It places as CSS anchor positioning does: the other side when its own has no room, a slide along its side to stay in the viewport, and the element's own `margin` as the gap. It publishes the room on its side as `--anchor_available_width` and `--anchor_available_height`
  - **break**: `Popover`'s content is in the top layer, held against the trigger, so no ancestor's `overflow` clips it and it follows the trigger while open. It's a `popover="manual"`, so the browser's popover style applies to a content element of your own: reset its `border`, `padding`, `overflow`, and `color` (`PopoverButton` does for its own). It now flips against the viewport alone, on every frame where it decided once at open, slides along its side to stay in view where it used to take another alignment, and hides while its trigger is out of view. Content taller than the viewport needs `max-height: var(--anchor_available_height)` with an `overflow`, since the page no longer scrolls to it
  - **break**: `Popover` is reshaped to plain state. `trigger` and `content` are attachments, not factories: `{@attach popover.trigger}` where it was `{@attach popover.trigger()}`. `position`, `align`, and `disabled` are fields to set, and `visible` is read-only, changed through `show`, `hide`, and `toggle`. Removed: `update`, the attachment params, `PopoverParameters` and `PopoverContentParameters` (the constructor takes `PopoverOptions`), `onshow` and `onhide`, `popover_class` (use a class on the content), `disable_outside_click`, and `offset` (the content's `margin` is the gap). `PopoverButton` and `ConfirmButton` lose the `popover_class` and `disable_outside_click` props
  - fix: `Popover` can be shown or toggled by another element's `onclick`, which used to close it again; closes when the click lands on another popover's trigger; stays open for a click on content that removes itself and for a drag that starts inside; hides when its trigger is removed; leaves Escape alone while it's out of view; and keeps `aria-expanded` right when its content has no outro
  - fix: a contextmenu opened inside a modal `<dialog>` closes, where it used to stay on screen, and doesn't shift the dialog's layout. Opened over a `Popover`, it closes alone on Escape, and the popover on the next
  - fix: `CopyToClipboard` shows a failure for `copied_display_duration`, where it used to stay until the next click
  - **break**: `PopoverButton` renders no wrapper `<span>`, so its button is the direct child of its parent. `popover_container_attrs` is removed from it and from `ConfirmButton`: move its classes to the button, or drop them where they only undid the wrapper
  - **break**: `Popover.container` is removed; the content positions against the trigger
  - **break**: `generate_position_styles` and `align_shift_to_fit` are removed from `position_helpers.ts`. In their place are `to_anchored_edges` and `to_anchored_placement` in viewport coordinates, with `edges_slide_to_fit`, `to_available_size`, and `box_intersect`
  - **break**: `ConfirmButton`, `CopyToClipboard`, and `PasteFromClipboard` show their `title` as a `tooltip`, and `AppShell`'s toggle its own, so none sets the `title` attribute. The text is the button's `aria-label` where the button is icon-only (a `ConfirmButton` with no `label` or `children`, its confirm button with no `popover_button_content`, a `CopyToClipboard` with no `children`) and its `aria-description` otherwise, where the content names it: `children` holding only an icon need a name of their own
  - **break**: `DialogContent`'s close button no longer has a `title`, which repeated its `aria-label`, and `DialogCloseButtonAttrs` loses the field

### Patch Changes

- fix: a linked type in an API signature keeps its link underline under `@fuzdev/fuz_css` 0.88.0 ([c571e5a](https://github.com/fuzdev/fuz_ui/commit/c571e5a))
- fix: `ThemeRoot` applies the color scheme on mount ([1b0ee08](https://github.com/fuzdev/fuz_ui/commit/1b0ee08))
  
  `ThemeRoot` now runs `sync_color_scheme` when it mounts, not only when the color scheme changes, so an app without the inline no-flash script in its `app.html` renders the `ThemeState`'s scheme instead of following the OS until the setting changes. Mounting still writes nothing to storage: `save_color_scheme` runs only on a change.

## 0.244.0

### Minor Changes

- feat: `DeclarationDetail` sorts a component's CSS custom properties by a design system's vocabulary ([b1f5b1a](https://github.com/fuzdev/fuz_ui/commit/b1f5b1a))
  
  - `css_vocabulary_context` (new `css_vocabulary.ts`) holds a `CssVocabulary` that classifies a name as a `token` or a `shared_hook`, defaulting to fuz_css's `default_variables` and `style_hooks`; `create_css_vocabulary` builds one for another design system, and `null` keeps svelte-docinfo's inference from the reads
  - the section lists shared hooks and tokens apart from the component's own names, which get hook rows even when read bare; every list sorts by name and skips a nested read a hook row's fallback already shows
  - every undocumented hook row is marked `inferred`, not only beside documented ones, and a hook an `@property` rule registers is marked `registered`
  - new texts `api_css_shared_hooks`, `api_css_tokens`, `api_css_registered`, and `api_css_registered_note`; `api_css_inferred_note` has new wording and only the `inferred` and `cssprop_tag` slots
  
  break: `Declaration`'s `css_hooks`, `css_local_properties`, and `css_reads` become the method `to_css_custom_property_roles(vocabulary)`, and `has_field` takes the vocabulary as its second argument
  
  deps: svelte-docinfo 0.23.0 for the API docs; an undocumented property counts as a hook by its `@property` registration, not its `syntax`, and never when registered `inherits: false`
- feat: add `stack_logos.ts`, each Fuz stack piece's icon and name color, keyed by the stack page's names ([16d0634](https://github.com/fuzdev/fuz_ui/commit/16d0634))
  
  - `stack_icons` maps a piece to its logo, or a glyph for one without
  - `to_stack_color_class` gives a piece's name color from `project_items`, and its own for zervo (pink), fuz_forge (red), and corpora (brown), which `ProjectLinks` doesn't list

### Patch Changes

- fix: `csp.ts` gives `frame-src` its full fallback, `create_csp_directives` words its `['none']` error safely, and `csp_directives_of_fuzdev` is typed as an `extend` entry ([faa5f12](https://github.com/fuzdev/fuz_ui/commit/faa5f12))
  
  - `csp_directive_specs` lists `default-src` after `child-src` in `frame-src`'s `fallback`, and `frame-src` in `default-src`'s `fallback_of`, following the CSP Level 3 fallback lists
  - extending a directive whose value is `['none']` throws an error that points to `overrides` alone; it used to suggest `replace_defaults: {'x': [...]}`, which drops every other library default
  - extending `['none']` onto a directive that is already `['none']` is a no-op, where it threw
  - `csp_directives_of_fuzdev` is a `CspDirectiveSourcesMap`, the type `extend` takes, where it was a `Partial<CspDirectives>`
- fix: text colored at fuz_css's stop 50, under AA contrast in light themes, moves to stop 60 - the `error` and `help` alert statuses (`--negative_60`, `--palette_b_60`, which also color the alert's icon and border) and the project names in `projects.ts` (`color_X_60`) ([aa44e95](https://github.com/fuzdev/fuz_ui/commit/aa44e95))

## 0.243.0

### Minor Changes

- feat: `ColorSchemeInput` takes `onselect`, called with the picked color scheme ([c10d8c8](https://github.com/fuzdev/fuz_ui/commit/c10d8c8))
- break: add `ContrastInput` and `ThemeState.contrast` (`'default' | 'high'`), which `ThemeRoot` composes over the picked theme and saves as `fuz:contrast`; `save_theme`/`load_theme` no longer read or write `{name, contrast}`, so a saved one loads its theme at default contrast, and an app assigning `compose_themes(theme, contrast_modifiers.high)` to `theme_state.theme` sets `theme_state.contrast = 'high'` instead; the new texts (`contrast_default`, `contrast_high`, `select_contrast`, `contrast_is_selected`) need translations where an app extends `FUZ_UI_TEXT_SET` ([c10d8c8](https://github.com/fuzdev/fuz_ui/commit/c10d8c8))
- feat: `DeclarationDetail` shows a component's CSS custom properties three ways, for svelte-docinfo's list of every property a component reads: the styling hooks keep their rows, a documented hook the component also sets itself carries a `local` chip, and the rest list by name, as `local` (set by the component, undocumented) or `reads` (mostly design tokens). `Declaration` gains `css_hooks`, `css_local_properties`, and `css_reads`. ([3d79df6](https://github.com/fuzdev/fuz_ui/commit/3d79df6))
  
  **Breaking**: needs svelte-docinfo 0.22.0 or later, for `isLikelyStylingHook` and the `setLocally` and `nestedInFallback` fields. `Declaration.has_field`, and so a `Component.--name` link, matches a component's styling hooks only, not every custom property in its list. `FuzUiTexts` gains `api_css_local`, `api_css_local_note`, and `api_css_reads`, which an app that translates the texts must add.
- feat: `EcosystemLinks` links the Fuz stack page and its intro post ([707c94b](https://github.com/fuzdev/fuz_ui/commit/707c94b))

## 0.242.0

### Minor Changes

- Update dependencies (BREAKING CHANGES) ([f160174](https://github.com/fuzdev/fuz_ui/commit/f160174))
  
  Breaking dependency changes:
  - @fuzdev/fuz_util: 0.86.0 → 0.87.0 (minor)
  - @fuzdev/fuz_css: 0.84.0 → 0.85.0 (minor)
  - @fuzdev/gro: 0.239.0 → 0.242.0 (minor)
  - @fuzdev/mdz: 0.11.0 → 0.14.0 (minor)
  - @fuzdev/fuz_code: 0.61.0 → 0.62.0 (minor)
- feat: `Popover` opens on the opposite side when its own would cut it off (past the viewport or an ancestor that clips overflow, like the last row of a scrolling table) and the other side has room (or has more room, when neither fits), and shifts its alignment to `start` or `end` when centered would push it out sideways; both decided at open, with `position_flip_to_fit` and `align_shift_to_fit` in `position_helpers.ts` ([e452dd5](https://github.com/fuzdev/fuz_ui/commit/e452dd5))
  
  fix: `PopoverButton`'s content takes its own width up to `--distance_md` or the viewport less a margin, where it wrapped at every word, shrunk to the trigger's container (a class in `popover_attrs` overrides it)

## 0.241.0

### Minor Changes

- break: `ConfirmButton` opens below its trigger by default, not to the left: it and `PopoverButton` no longer set their own `position`, `align`, or `disable_outside_click`, taking `Popover`'s (below, centered); pass `position="left"` to keep the old placement. Its icon-only trigger and its confirm button are now named by their `title` with the icon decorative, where the icon's "remove, x mark" was the name and the title only its description; a trigger without a `title` is still named by its icon ([c968365](https://github.com/fuzdev/fuz_ui/commit/c968365))
- feat: `ConfirmButton` takes an `icon` for its confirm button and an icon-only trigger, defaulting to `icon_remove` ([2cdc3eb](https://github.com/fuzdev/fuz_ui/commit/2cdc3eb))
- feat: `PopoverButton` takes an optional `popover`, a `Popover` you own, to show, hide, or read it from outside; it takes the place of the button's HTML `popover` attribute ([5e71037](https://github.com/fuzdev/fuz_ui/commit/5e71037))
- break: `PopoverButton`'s `children` and `button`, and `ConfirmButton`'s `label` and `children` and its `popover_content` and `popover_button_attrs`/`popover_button_content`, are union types that exclude each other, where both together logged a DEV error; `Popover` takes `disabled`, which hides it and blocks `show` (`PopoverButton` sets it from its button's `disabled`); `ConfirmButton` forwards `popover`, and `popover_button_attrs.class` adds to the confirm button's classes rather than replacing them; a wrapper spreading button attributes into `ConfirmButton` or `PopoverButton` omits `popover`, the HTML attribute their `popover` prop takes the place of ([32ab69b](https://github.com/fuzdev/fuz_ui/commit/32ab69b))
- feat: `ProjectLinks` follows the Fuz stack page: its order (cord first), its taglines as descriptions, fuz and pglet added, and a status tag from the new optional `ProjectItem.status` (`ProjectStatus`, `'early' | 'experimental'`) in place of the `[pre-alpha]` description prefix; its heading reads "Projects", and cord links to cord.fuz.dev ([1e5d22c](https://github.com/fuzdev/fuz_ui/commit/1e5d22c))
- break: `Svg` without `size`, `width`, or `height` fills its container's width at its `viewBox`'s aspect ratio, `width: 100%` where it was `auto`, so Safari no longer collapses it to zero width as a flex item; `--font_size` still sizes it when set. An unsized `Svg` in a box that sizes to its content, like a button beside text, now grows to fill it: use `Icon` beside text, or pass `size` ([cf7fcbe](https://github.com/fuzdev/fuz_ui/commit/cf7fcbe))
- feat: add `SwapButton`, a button that swaps between two forms in place (like reset and restore), keeping its size and focus; controlled by `swapped`, with `swapped_children` and `swapped_attrs` for the swapped form ([4447d1d](https://github.com/fuzdev/fuz_ui/commit/4447d1d))

### Patch Changes

- redraw `logo_mdz` as an angular inkwell and `logo_docs_fuz_dev` as a cyan owl, and lower `logo_pglet`'s tail ([4b1e95f](https://github.com/fuzdev/fuz_ui/commit/4b1e95f))
- fix: `Svg` (and so `Icon`) names itself from a passed `aria-label` before the icon data's own `label`, so `aria-label` renames an icon as `label` does ([3d8b7bc](https://github.com/fuzdev/fuz_ui/commit/3d8b7bc))
- fix: `SwapButton`'s forms fill a fixed-size button like `icon_button`, so a `Svg` inside one, which scales to its container, renders instead of collapsing to nothing ([484d8ed](https://github.com/fuzdev/fuz_ui/commit/484d8ed))

## 0.240.0

### Minor Changes

- feat: add `Icon` from zzz, a text-sized `Svg` (`1em`, inline, unshrinking), decorative (`aria-hidden`) unless given `label` or `aria-label`, unlike zzz's, so an icon-only button passes `label`; `ContextmenuEntry` takes `checked`, making it a `menuitemcheckbox`, and `ContextmenuToggleEntry` is one, reading "{label} enabled" (the `contextmenu_enabled` text) with a checkmark while checked; `PopoverButton`'s container is a `<span>`, safe inside a `<p>`, and `popover_container_attrs` takes span attributes; `CopyToClipboard` wraps its icon in a `<span>`, not a `<div>` ([47b9227](https://github.com/fuzdev/fuz_ui/commit/47b9227))
- break: `PendingButton` is `aria-disabled` while `pending` instead of natively `disabled`, keeping focus and its accessible name and swallowing clicks in the capture phase, so no listener on the button sees them, attachments passed through `rest` included; `disabled` no longer falls back to `pending`, so drop `disabled={false} aria-disabled={pending}` workarounds ([63b15ca](https://github.com/fuzdev/fuz_ui/commit/63b15ca))
- break: requires `@fuzdev/fuz_css` 0.84.0 or later; `PopoverButton`'s inline-flex container default moves to fuz_css's `fuz.components` layer ([4d8d137](https://github.com/fuzdev/fuz_ui/commit/4d8d137))
- feat: add `Popover`, `position_helpers.ts`, `PopoverButton`, and `ConfirmButton` from fuz_app, and `ContextmenuCopyEntry` and `ContextmenuToggleEntry` from zzz; `ConfirmButton`'s trigger is now a `PendingButton`, and the new texts (`confirm`, `confirm_action`, `contextmenu_copy`, `contextmenu_copy_again`, `contextmenu_enabled`) need translations where an app extends `FUZ_UI_TEXT_SET`; for zzz's migration, `ContextmenuCopyEntry`'s `preview_limit` now counts the `...` within it, and `ContextmenuToggleEntry` requires `label` or `children`; `PopoverButton` and `ConfirmButton` take no `onclick` (the popover trigger swallows its clicks), and `ConfirmButton` closes an open popover while `pending`; `PopoverButton`'s container is now `display: inline-flex` (in fuz_css's `fuz.base` layer, so a class like `display:flex` overrides it), so a `bottom`/`top` popover centers on its button; `ConfirmButton`'s default icon is sized `1em` instead of collapsing to nothing ([f27831d](https://github.com/fuzdev/fuz_ui/commit/f27831d))

## 0.239.0

### Minor Changes

- feat: add `logo_zzz`, `logo_zervo`, `logo_cord`, `logo_zap`, `logo_corpora`, `logo_pglet`, and `logo_fuz_forge` to `logos.ts`, and zzz, cord, zap, and docs.fuz.dev to `project_items` ([247718e](https://github.com/fuzdev/fuz_ui/commit/247718e))

## 0.238.0

### Minor Changes

- feat: add the `piece` snippet to `Breadcrumb`, setting each path piece's link content while the link keeps its `href` ([e3d18a3](https://github.com/fuzdev/fuz_ui/commit/e3d18a3))

## 0.237.0

### Minor Changes

- break: fuz_ui's English is data, `FUZ_UI_TEXT_SET`, a fuz_util text set, and `FuzUiTexts` is derived from it (`Texts<typeof FUZ_UI_TEXT_SET>`); `FUZ_UI_TEXTS_EN` is `create_texts(FUZ_UI_TEXT_SET)`. An app adds its languages with `extend_texts(FUZ_UI_TEXT_SET, translations)` from fuz_util's `create_text_definers` (every key, `null` for none yet) instead of writing every text as its own function. `split_text` and `TextPiece` move to `@fuzdev/fuz_util/texts.ts`. A `{count}` now takes the locale's digit grouping (`1,000 modules found`). Needs `@fuzdev/fuz_util` 0.86.0 (peer `>=0.86.0`). ([a106ada](https://github.com/fuzdev/fuz_ui/commit/a106ada))

## 0.236.0

### Minor Changes

- break: the labels system is renamed texts, so "label" keeps its UI meaning (a control's name, as in `aria-label`, `sidebar_label`, and `toggle_label`): `fuz_ui_labels.ts` → `fuz_ui_texts.ts`, `FuzUiLabels` → `FuzUiTexts`, `FUZ_UI_LABELS_EN` → `FUZ_UI_TEXTS_EN`, `fuz_ui_labels_context` → `fuz_ui_texts_context`, `split_label` → `split_text`, `LabelPiece` → `TextPiece`, and `SplitLabel.svelte` → `SplitText.svelte`, whose prop `label` is now `text`; the `labels` docs tome is now `texts`, at `/docs/texts` ([7b34cd1](https://github.com/fuzdev/fuz_ui/commit/7b34cd1))

## 0.235.0

### Minor Changes

- add `fuz_ui_labels_context`: the text components show on their own (`CopyToClipboard`, `PasteFromClipboard`, `DialogContent`'s close, `AppShell`'s sidebar and toggle, `ColumnLayout`'s toggle, `Redirect`'s fallback line, `RadioMenu`'s default titles, `ColorSchemeInput`'s options, `HueInput`, `ThemeInput`, `Hashlink`, the context menu's name and an entry's error title, and the docs system: `Docs`' menu and navs, `DocsSearch`, `DocsPageLinks`, `DocsTertiaryNav`, `DocsFooter`, `LibrarySummary`, `ApiIndex`, `ApiModule`, `ApiModulesList`, `ApiDeclarationList`, `DeclarationDetail`) comes from `FuzUiLabels`, English by default, so an app can set its own language at its root; every label is a function, of nothing (`close()`) or of one object of named values (`select_option({option})`), so compiled messages with matching keys and placeholders satisfy the type as they are; `AppShell`'s `sidebar_label` now defaults to the labels' `sidebar`, and `RadioMenu` keys its options by the option itself rather than by its label, so a language switch keeps each button and its focus; `split_label` splits a label around values a component renders as markup, and `SplitLabel` renders it with a snippet for each slot; `TomeSectionHeader` takes an optional `fragment`, so a translated heading keeps its anchor; `DocsSearch`'s `placeholder` defaults to the labels' `docs_search_placeholder` and `ColumnLayout`'s `toggle_label` to `column_layout_toggle`; `DeclarationDetail`'s alias chip reads "alias of X in Y" where it ran the two together; `Hashlink`'s English accessible name is "link to this section", not "hashlink" ([a170d58](https://github.com/fuzdev/fuz_ui/commit/a170d58))
  
  break: a context menu `EntryState` that failed sets `failed`, and its `error_message` is the failure's own message or `null`, no longer `'unknown error'`; `ContextmenuEntry` words it through the labels

## 0.234.0

### Minor Changes

- break: `Svg`'s default fill is `currentColor`, was `var(--text_color, #000)`, so an icon follows its element's `color` (a selected button's icon now draws in its inverse text color); an ancestor setting only `--text_color` no longer tints an icon, so set `color` or pass `fill` ([e0ac6a7](https://github.com/fuzdev/fuz_ui/commit/e0ac6a7))

## 0.233.0

### Minor Changes

- break: `Card` replaces `--icon_margin` with `--icon_gap_inline` (beside the icon, for `start` and `end`) and `--icon_gap_block` (above or below it, for `top` and `bottom`), applied as the card's flex `gap`; it widens its inline padding and the inline icon gap, and a string icon's box is as tall as its size, matching a snippet's ([643699b](https://github.com/fuzdev/fuz_ui/commit/643699b))

### Patch Changes

- fix: `Docs` stacks its primary nav above the wide sidebar so the scrolled shadow shows across it, through `DocsPrimaryNav`'s new `--docs_primary_nav_z_index` (default `10`) ([9f7700d](https://github.com/fuzdev/fuz_ui/commit/9f7700d))
- feat: `Hashlink` takes `--hashlink_opacity` and `--hashlink_font_size` and no longer shrinks in a flex row, so a parent reveals it on hover with `.parent:hover { --hashlink_opacity: 1; }` instead of `:global(.hashlink)` ([4b348c2](https://github.com/fuzdev/fuz_ui/commit/4b348c2))
- fix: `HueInput` fills its hue strip's side insets with the gradient's endpoint color again, so the strip reads edge to edge ([545c08f](https://github.com/fuzdev/fuz_ui/commit/545c08f))

## 0.232.0

### Minor Changes

- break: API docs need data from svelte-docinfo 0.19.0 or later, whose signature fields they read in place of the flat signature. Data from an earlier svelte-docinfo renders a type predicate return as its `boolean`, drops a `this` parameter and a `const` type parameter's modifier, and names a destructured parameter `__0`. ([718145b](https://github.com/fuzdev/fuz_ui/commit/718145b))
  
  feat: a type predicate or assertion return composes and links (`x is A`, `asserts x is A`), as do a `this` parameter, a destructured parameter (shown as its pattern, `{ a, b = 1 }`), and a `const` type parameter. A function-typed property with one signature reads `readonly now: () => number`. Heritage clauses, generic constraints and defaults, and braced `@throws` types render from their trees. `Declaration` gains `return_predicate`, `this_type`, `this_type_info`, `extends_types_info`, and `implements_types_info`.
- feat: API docs follow-ups — a declaration's fields are linkable: `DeclarationLink` takes a `field` (`field="toggle"` links `#Name.toggle`), `DocsLink` resolves `` `Name.field` `` and `` `Name.method()` `` in TSDoc prose to the field's anchor (`Declaration` gains `has_field`), and `DocsPageLinks` selects the owning declaration for a field's fragment. `DeclarationDetail` composes a callback prop's type from its parameters and return type (`load?: (themes?: Theme[]) => Theme`) so alias names survive and link, lists a member's overloads, moves a default that spans lines to a dedented block under the signature, quotes names that aren't identifiers (`'default-src'?: …`), renders linked types inside a signature as plain links, highlights the field its fragment targets, labels each field's hashlink with its target, renders `@throws` and `@mutates` descriptions as mdz, drops the `generics` section where a composed signature states them, and derives its heading levels from the enclosing `TomeSection` depth (labels are `h3` under an `h2` declaration, as on the API index). ([583a051](https://github.com/fuzdev/fuz_ui/commit/583a051))
  
  breaking: `dedent_css_fallback` in `helpers.ts` is renamed `dedent_continuation_lines`, since it now also dedents multi-line defaults
- feat: head API docs fields with their TypeScript signatures — `DeclarationDetail` renders each member, prop, and parameter under its signature (`readonly name?: Type = default`, `name(a: A): R`), composed from the structured data so every type links, and composes a function's, snippet's, and overload's own signature the same way; a signature whose extraction failed keeps its flat form. The `type`, `optional`, and repeated `returns` rows are gone, a parameter gets a row only when it has a description, default, or documented properties (now rendered), and the field groups are labeled (`parameters`, `props`, `members`). The description comes before the import statement, members before examples, and a signature that only repeats the declaration's name is dropped. Each rendered field (members, props, CSS custom properties, parameters with a row) has a `Declaration.field` id and a hashlink, `@throws` types render through `TypeLink`, and `Hashlink` shows on keyboard focus. `TypeLink` links the declaration names inside a flat object or function type (`(a: A) => B`, `{ a: A; }`), keeping the syntax highlighting, and never links a TypeScript keyword such as `string` to a declaration of that name. New `declaration_detail.ts` and `type_link.ts` hold the pure helpers. ([dc7d03e](https://github.com/fuzdev/fuz_ui/commit/dc7d03e))
  
  breaking: the `hash` of `DeclarationLink` (and of `DocsLink` and `TypeLink`, which forward it) replaces the declaration's own fragment instead of appending a second one (`#Name#hash`), so a field is `hash="Name.field"`; `ApiDeclarationList` no longer sets `id` on each declaration's `article` (the section header's hashlink already carries it); `DeclarationDetail`'s field names are `h5` (a field's own parameters `h6`), not `h4`
- feat: API docs read svelte-docinfo's newer fields: a callable property written with a named function type heads as `handler: Handler` (the function type it expands is its hover text), a destructured parameter anchors and labels its documented properties by its `@param` name (`f.options`, `options.git`) instead of `__0`, and a declaration's import line names the source file (`@pkg/lib/foo.ts`) when the package's `exports` map that extension ([08fbf28](https://github.com/fuzdev/fuz_ui/commit/08fbf28))
- feat: `Docs` gets a `layout` prop, `'centered'` (the new default) or `'flush'`, and `AppShell` a `--sidebar_left` hook ([7980e9c](https://github.com/fuzdev/fuz_ui/commit/7980e9c))
  
  breaking: standalone docs sites change appearance on wide screens. The tome menu sits against the centered page again, as it did before `Docs` moved onto `AppShell`; pass `layout="flush"` to keep it at the viewport's left edge. `--docs_content_max_width` and `--docs_content_padding` are now set on `.docs-shell` (on `.docs` only when nested), so override them there. `layout` has no effect when `Docs` is nested in an outer `AppShell`, whose own sidebar can set `--sidebar_left` (wide mode only).
- feat: `TypeJsonView` links the declaration names inside a tree's terminal text (`typeof A`, an object type's `{ a: B; }`, a function type's `(a: A) => B`), as `TypeLink` links a flat string; new `link_type_json_terminals` in `type_link.ts` ([2e9ddf1](https://github.com/fuzdev/fuz_ui/commit/2e9ddf1))

### Patch Changes

- feat: flip `logo_svelte_docinfo` horizontally ([d2fed7f](https://github.com/fuzdev/fuz_ui/commit/d2fed7f))
- fix: a dotted chain in type text whose head links nowhere (a namespace import: `typeof specs.a_spec` links `a_spec`) links its last name, and a class constructor's overloads render without the instance-type return its header omits ([554b3c1](https://github.com/fuzdev/fuz_ui/commit/554b3c1))

## 0.231.0

### Minor Changes

- Update dependencies (BREAKING CHANGES) ([5c1e45f](https://github.com/fuzdev/fuz_ui/commit/5c1e45f))
  
  Breaking dependency changes:
  - @fuzdev/gro: 0.238.0 → 0.239.0 (minor)

## 0.230.0

### Minor Changes

- feat: add browser media building blocks, the stateful ones taking injected deps: `MediaDevicesState` (`media_devices.svelte.ts`: devices, mic and camera permissions, device picks kept while a device is away and checked per kind with `labeled_for`, and `pick_audio_output`'s `AudioOutputPick`), `LocalMedia` (`local_media.svelte.ts`: the mic, camera, or screen, where off releases the device, a mic reads `live` only once it's heard, and `silent` after `LOCAL_MEDIA_SILENT_AFTER` with nothing heard, with `LOCAL_MEDIA_SILENT_MESSAGE` as default words), `AudioLevelState` and level probes (`audio_level.svelte.ts`), `RemoteAudio` (`remote_audio.svelte.ts`: a call's remote streams through one `AudioContext` unlocked in a click, with per-stream volume and mute, the output device, and a resume prompt state), output routing (`audio_output.ts`), and `MediaAccessError` reasons with default words (`media_errors.ts`, including `play_refused` and `MEDIA_PLAY_REFUSED_ERROR_NAME` for an autoplay refusal) ([eb80579](https://github.com/fuzdev/fuz_ui/commit/eb80579))
- Update dependencies (BREAKING CHANGES) ([a3e441f](https://github.com/fuzdev/fuz_ui/commit/a3e441f))
  
  Breaking dependency changes:
  - @fuzdev/fuz_util: 0.81.0 → 0.83.0 (minor)
  - @fuzdev/fuz_css: 0.81.0 → 0.83.0 (minor)
  - @fuzdev/gro: 0.229.0 → 0.238.0 (minor)
  - @fuzdev/mdz: 0.9.0 → 0.11.0 (minor)
  - @fuzdev/fuz_code: 0.59.0 → 0.61.0 (minor)

## 0.229.1

### Patch Changes

- feat: `DocsMenu` reads `--docs_menu_category_spacing` for the margin around each category (default `--space_xl6`), for a site that lists the menu in a denser nav ([cbe950e](https://github.com/fuzdev/fuz_ui/commit/cbe950e))
- fix: `DocsPrimaryNav` renders inside an iframe too, so an embedded docs site keeps its breadcrumb and, on narrow screens, the menu button (the tome menu was unreachable there), and no longer leaves a gap above the wide sidebar or flashes out after hydration ([cbe950e](https://github.com/fuzdev/fuz_ui/commit/cbe950e))

## 0.229.0

### Minor Changes

- feat: add `AppShell`, `SidebarState` (`sidebar_state.svelte.ts`), `MenuLink`, and `ColumnLayout`, moved from `@fuzdev/fuz_app/ui/` with API changes for consumers switching over: ([4a98826](https://github.com/fuzdev/fuz_ui/commit/4a98826))
  
  - `AppShell`: `sidebar_width` is a CSS length (`'240px'`), set inline only when passed, else `--sidebar_width` defaults to `180px` from CSS; the `toggle_button` snippet is removed (render a toggle anywhere, reading `sidebar_state_context` and the state's `id`); `sidebar_label` also names the built-in toggle; the keyboard shortcut ignores keys pressed with Ctrl, Meta, or Alt; the narrow overlay also closes on a hash change (an in-page link skips `afterNavigate`); new `--sidebar_top` hangs the wide sidebar below a top bar; cascade layers are `fuz_ui.app_shell_base` and `fuz_ui.app_shell_narrow`
  - `SidebarState`: `show_sidebar_wide` → `show_wide`, `show_sidebar_narrow` → `show_narrow`, `show_sidebar` → `show`, `toggle_sidebar(value?)` → `toggle()` (set `show` to choose a value), the `sidebar_id` option and field → `id`; `activate()` and the `enabled` setter are removed (pass the `enabled` getter option)
  - `MenuLink`: takes a resolved `href` in place of `path`, adds `exact` and a `selected` override, and server-renders `selected` and `aria-current` correctly (it rendered every link `selected`, and missed relative hrefs); a link to the site root now needs `exact`, since it contains every page
  - `ColumnLayout`: `column_width` → `aside_width` (no inline default), `--column_width` → `--column_layout_aside_width`, `--column_toggle_bg` → `--column_layout_toggle_bg`; the stacked aside also closes on a hash change
  - new `href_contains_current_page` in `page_helpers.ts`
- feat: rebuild `Docs` on `AppShell` — the tome menu is the shell's sidebar (a fixed 240px beside the content, an overlay at or below 800px opened from the primary nav's menu button), and the page links are a sticky column above 1000px that moves into the sidebar at or below it, all by CSS ([62d31fe](https://github.com/fuzdev/fuz_ui/commit/62d31fe))
  
  - nested in any outer `AppShell`, `Docs` renders only the page and its links column: the outer sidebar must render a `DocsMenu` (or the menu is missing) and, for narrow screens, a `DocsPageLinks` under a `docs_links_context` set above both, which `Docs` then shares; `primary_nav`, `secondary_nav_header`, and `secondary_nav_footer` don't render (DEV warns); `--docs_sticky_top` offsets the sticky column below an outer header
  - `DocsMenu` takes tomes as `DocsMenuTome` (`slug`, `title`, `category` only), so a site's own nav can list them without importing their page components, and marks the current tome through `href_is_current_page` (it compared a relative server href to the pathname), now also with `aria-current="page"`; `tome_to_title` and `tome_to_pathname` take the same narrower shapes
  - every docs page now ships `AppShell`'s inline `<style media>` in the head, which needs CSP `style-src-elem 'unsafe-inline'` (the `csp.ts` defaults allow it)
  
  breaking: `Docs` renders inside an `.app-shell.docs-shell` root instead of `display: contents`, and its `main` no longer clips overflow; `DocsSecondaryNav` is now a plain `nav` (its rest props are `nav` attributes) without fixed positioning; `DocsTertiaryNav` loses its fixed positioning and background (`Docs` positions it); `DocsSecondaryNav`, `DocsTertiaryNav`, and `DocsPageLinks` drop their `sidebar` prop; `DocsMenu`, `DocsPageLinks`, and `DocsList` drop `expand_width` and always fill their container; `--docs_sidebar_width`, `--docs_secondary_nav_padding`, and `--docs_menu_width` are gone, and `--docs_primary_nav_height` is set on the shell root, so it's absent in nested mode

## 0.228.0

### Minor Changes

- add `logo_fuz_schema`, a fossilized femur, and a fuz_schema entry in `projects.ts` ([7f07150](https://github.com/fuzdev/fuz_ui/commit/7f07150))

### Patch Changes

- fix: declaration maps resolve to the shipped source, so go-to-definition lands in `src/lib` ([8a80d8b](https://github.com/fuzdev/fuz_ui/commit/8a80d8b))

## 0.227.0

### Minor Changes

- Update dependencies (BREAKING CHANGES) ([2618bef](https://github.com/fuzdev/fuz_ui/commit/2618bef))
  
  Breaking dependency changes:
  - @fuzdev/fuz_util: 0.80.0 → 0.81.0 (minor)
  - @fuzdev/gro: 0.226.0 → 0.229.0 (minor)
  - @fuzdev/fuz_css: 0.79.0 → 0.81.0 (minor)
  - @fuzdev/fuz_code: 0.58.0 → 0.59.0 (minor)
  - @fuzdev/mdz: 0.8.0 → 0.9.0 (minor)

## 0.226.0

### Minor Changes

- Update dependencies (BREAKING CHANGES) ([1335aa0](https://github.com/fuzdev/fuz_ui/commit/1335aa0))
  
  Breaking dependency changes:
  - @fuzdev/fuz_util: 0.79.0 → 0.80.0 (minor)
  - @fuzdev/fuz_css: 0.78.0 → 0.79.0 (minor)
  - @fuzdev/gro: 0.223.0 → 0.226.0 (minor)
  - @fuzdev/mdz: 0.7.0 → 0.8.0 (minor)
  - @fuzdev/fuz_code: 0.56.0 → 0.58.0 (minor)

## 0.225.0

### Minor Changes

- break: upgrade to fuz_css 0.78 - the `@fuzdev/fuz_css` peer is `>=0.78.0` ([71edcb2](https://github.com/fuzdev/fuz_ui/commit/71edcb2))
  
  fuz_css 0.77 and 0.78 hold raised surfaces like `shade_10` nearer the ground, derive the default control border by mixing `shade_30` toward `shade_50` (a quarter of the way at no contrast, all the way at high contrast), and move the neutral `.selected` fill to `shade_70`. None of the fuz_css APIs fuz_ui imports changed, but its components render on the new surfaces, borders, and selected fill.

## 0.224.0

### Minor Changes

- break: upgrade to fuz_css 0.76 - the `@fuzdev/fuz_css` peer is `>=0.76.0` ([9432b7e](https://github.com/fuzdev/fuz_ui/commit/9432b7e))

  fuz_css 0.76 makes contrast one `--contrast` knob that the high-contrast modifier sets, and removes the low-contrast modifier, so `contrast_modifiers` is `{high}`. `save_theme` persists only `{name, contrast: 'high'}` compositions, and `load_theme` loads a `{name, contrast: 'low'}` saved by an earlier release as the registry theme `name`, uncomposed. A whole low-contrast composition saved before 0.223 (when compositions were saved whole) still parses and loads as a custom theme under its saved name.

### Patch Changes

- components set their display and position with fuz_css keyword classes, so a display literal passed through `Glyph`'s or `PendingAnimation`'s `class` now overrides the default ([b9599c2](https://github.com/fuzdev/fuz_ui/commit/b9599c2))
- fix: `load_theme` loads a whole saved theme named like a registry theme's contrast composition (`ledger (high contrast)`) as the registry's current composition, so a composition saved whole before 0.223 stops loading as a stale snapshot ([bf388ed](https://github.com/fuzdev/fuz_ui/commit/bf388ed))

## 0.223.0

### Minor Changes

- break: upgrade to fuz_css 0.74 - the color-scheme helpers, `ThemeState.color_scheme`, and `ColorSchemeInput`'s `value` are typed `ColorSchemePreference`, the contextmenu entries' children are `menuitem_content`/`menuitem_icon`/`menuitem_title`, and the `@fuzdev/fuz_css` peer is `>=0.74.0` ([6948a70](https://github.com/fuzdev/fuz_ui/commit/6948a70))
- break: `ThemeRoot` takes a `themes` registry and an injected `resolve_theme`, persists themes by reference, and `save_theme(theme, themes?, key?)` and `load_theme(themes?, fallback?, key?)` take the registry ([9575af8](https://github.com/fuzdev/fuz_ui/commit/9575af8))

  A registry theme saves by its name and a registry theme composed with a contrast modifier as `{name, contrast}`, so a load takes the registry's current version, recomposed; any other theme saves whole, trimmed to `name`, `summary`, `scheme`, and `variables`, and `parse_saved_theme` is the parsing half of `load_theme`. Inject `resolve_theme_stance` from `@fuzdev/fuz_css/theme_stance.ts` as `resolve_theme` so a single-scheme theme like `phosphor` renders its stance mirror: `ThemeRoot` throws at creation when `themes` or `theme_fallback` holds a stanced theme without it, and a stanced theme outside `themes` - from storage or set at runtime - logs an error and renders without its mirror.

## 0.222.1

### Patch Changes

- fix: center `LibrarySummary` within a wider parent ([ca601d1](https://github.com/fuzdev/fuz_ui/commit/ca601d1))

## 0.222.0

### Minor Changes

- break: `csp_directives_of_fuzdev` now allows only `*.fuz.dev` ([b971b4e](https://github.com/fuzdev/fuz_ui/commit/b971b4e))
- break: remove `LibraryDetail`; use `LibrarySummary` for package metadata and the `api` tome for the module index ([ce11d11](https://github.com/fuzdev/fuz_ui/commit/ce11d11))
- break: rename `logo_fuz_docs` to `logo_docs_fuz_dev` ([e89680a](https://github.com/fuzdev/fuz_ui/commit/e89680a))
- break: remove `logo_fuz_host` and the fuz_host entry in `projects.ts` ([f177748](https://github.com/fuzdev/fuz_ui/commit/f177748))

## 0.221.0

### Minor Changes

- Update dependencies (BREAKING CHANGES) ([2e3b9d8](https://github.com/fuzdev/fuz_ui/commit/2e3b9d8))

  Breaking dependency changes:

  - @fuzdev/fuz_util: 0.78.0 → 0.79.0 (minor)
  - @fuzdev/fuz_css: 0.71.1 → 0.72.0 (minor)
  - @fuzdev/mdz: 0.6.0 → 0.7.0 (minor)
  - @fuzdev/gro: 0.222.0 → 0.223.0 (minor)
  - @fuzdev/fuz_code: 0.54.0 → 0.56.0 (minor)

- add `logo_mdz`, a pen nib hovering over an inkwell, and an mdz entry in `projects.ts` ([2f20eae](https://github.com/fuzdev/fuz_ui/commit/2f20eae))
- upgrade svelte-docinfo 0.17.0: `DeclarationDetail` renders a `@cssprop` tag's `default` beside the style's `fallback`, one row when they agree ([86d9378](https://github.com/fuzdev/fuz_ui/commit/86d9378))
- chore: upgrade fuz_css 0.71.1, fuz_util 0.78.0 and gro 0.222.0 ([232c9f0](https://github.com/fuzdev/fuz_ui/commit/232c9f0))

## 0.220.0

### Minor Changes

- feat: render a component's CSS custom properties in `DeclarationDetail` ([abc6609](https://github.com/fuzdev/fuz_ui/commit/abc6609))

  `Declaration` gains `css_custom_properties`, read from the svelte-docinfo `ComponentDeclarationJson.cssCustomProperties` field. `DeclarationDetail` lists them after the props, with each property's description, syntax, and fallback; when a list mixes both, it marks the ones inferred from a `var()` fallback rather than documented with a `@cssprop` tag. The field comes from svelte-docinfo 0.16.0's CSS custom property analysis, so the `svelte-docinfo` dev dependency is now `^0.16.0`; data from an older svelte-docinfo has no field, and nothing extra renders.

## 0.219.0

### Minor Changes

- break: render module-comment doc fields in `ApiModule`, replacing `Module.has_module_comment` with `has_module_doc` ([c6516ff](https://github.com/fuzdev/fuz_ui/commit/c6516ff))

  `Module` gains `examples`, `see_also`, `since`, `deprecated_message`, `internal_message`, `is_deprecated`, and `is_internal`, read from the svelte-docinfo `ModuleJson` doc fields. The module page renders them as a declaration's are (deprecated/internal chips and messages, since, examples, see also), and directory listings add the deprecated/internal chips. `has_module_doc` is true for a tag-only module comment, which has no `module_comment`. The fields come from svelte-docinfo's module-comment tag parsing (0.14.0); with an older svelte-docinfo they are absent and nothing extra renders.

## 0.218.0

### Minor Changes

- break: remove `logo_fuz_mastodon` and the fuz_mastodon entry in `projects.ts` ([7ef76b6](https://github.com/fuzdev/fuz_ui/commit/7ef76b6))

## 0.217.0

### Minor Changes

- chore: upgrade deps ([3de6b47](https://github.com/fuzdev/fuz_ui/commit/3de6b47))

## 0.216.1

### Patch Changes

- fix: `load_theme` parses the stored theme with fuz_css's `parse_theme`, falling back when it's malformed or from an older shape ([e9c7e14](https://github.com/fuzdev/fuz_ui/commit/e9c7e14))

## 0.216.0

### Minor Changes

- **breaking** chore: peer `@fuzdev/fuz_css` `>=0.68.0`, whose `Theme` and `StyleVariable` are `@fuzdev/fuz_schema` schemas, so their types no longer need `zod` installed ([713f16f](https://github.com/fuzdev/fuz_ui/commit/713f16f))

## 0.215.0

### Minor Changes

- **breaking** fix: `DocsList` and `Card` use fuz*css 0.67's `--ink*\*`overlays, and the`@fuzdev/fuz_css`peer is`>=0.67.0` ([024ab0d](https://github.com/fuzdev/fuz_ui/commit/024ab0d))

  - under fuz*css 0.67 the `--fg*\*`variables they used are gone, so the docs menu lost its hover, selected, and highlighted backgrounds and`Card` its fill
  - upgrade `@fuzdev/fuz_css` to 0.67 with this release; `--ink_*` doesn't exist before it

## 0.214.0

### Minor Changes

- **breaking** feat: `Tome` is a TypeScript interface instead of a zod schema, and zod is no longer a peer dependency ([dec6b20](https://github.com/fuzdev/fuz_ui/commit/dec6b20))

  - import `Tome` as a type, `import type {Tome}` or `{type Tome}`: it has no runtime value now, so a plain `import {Tome}` fails `verbatimModuleSyntax` (SvelteKit's default) and, in a `.svelte` file, fails to load with a missing export; code that already imports it as a type changes nothing
  - `Tome.parse`, `Tome.safeParse`, `Tome.shape`, and the rest of the zod schema are gone; validate tomes with your own schema if you need to

### Patch Changes

- feat: `DeclarationDetail` renders `@mutates` on component props and class/interface members, not just top-level declarations, and a bare `@mutates target` no longer renders a dangling dash ([c510d86](https://github.com/fuzdev/fuz_ui/commit/c510d86))

## 0.213.0

### Minor Changes

- **breaking** feat: support SvelteKit 3 (`@sveltejs/kit` peer `^3`, `@fuzdev/gro` peer `>=0.214.0`, the first Gro that supports SvelteKit 3) ([f24dc56](https://github.com/fuzdev/fuz_ui/commit/f24dc56))

  - `Redirect` navigates with kit 3's `goto` option `replace` (was the deprecated `replaceState`), and falls back to `location.replace` for URLs `goto` rejects - kit 3's `goto` rejects same-origin URLs that aren't app routes, and `Redirect` to another host now redirects client-side too
  - `href_is_current_page` takes any `Pick<URL, 'href' | 'origin' | 'pathname'>`, so kit 3's readonly `page.url` fits
  - `create_csp_directives` TSDoc names the flat `csp.directives` option passed to `sveltekit()`

## 0.212.0

### Minor Changes

- **breaking** feat: `Card`'s `align` takes logical values, `'start' | 'end' | 'top' | 'bottom'` in place of `'left' | 'right' | 'above' | 'below'`, and `tag` is typed as an HTML tag name ([9ca7313](https://github.com/fuzdev/fuz_ui/commit/9ca7313))
- **breaking** feat: `Card` shows no icon unless given one, where it defaulted to 🔗 for a link and 🪧 otherwise, and an absent, `null`, or empty `icon` renders no icon element; pass `icon="🔗"` to keep the old look, and drop `icon=""` and empty `{#snippet icon()}{/snippet}` opt-outs ([9ca7313](https://github.com/fuzdev/fuz_ui/commit/9ca7313))
- feat: `href_is_current_page` in `page_helpers.ts`, whether a link leads to the current page ignoring a trailing slash, the query, and the hash; `Card`'s `selected` and `ContextmenuLinkEntry`'s `aria-current` use it in place of an exact pathname match ([9ca7313](https://github.com/fuzdev/fuz_ui/commit/9ca7313))

### Patch Changes

- fix: `Alert`'s icon is `aria-hidden`, an empty `icon` renders none as `null` does, and `AlertStatusOptions.icon` is a `string`, so each status shows its own icon rather than falling back to `inform`'s ([9ca7313](https://github.com/fuzdev/fuz_ui/commit/9ca7313))
- fix: `Breadcrumb` links are at least one line tall, so a breadcrumb holding only the root icon is as tall as one with path pieces, and a header around it doesn't shift between pages ([94b7bbc](https://github.com/fuzdev/fuz_ui/commit/94b7bbc))
- fix: `Card`'s icon is `aria-hidden`, an icon on top or bottom stays centered on narrow screens, and `tag="button"` defaults to `type="button"` ([9ca7313](https://github.com/fuzdev/fuz_ui/commit/9ca7313))

## 0.211.0

### Minor Changes

- feat: `Breadcrumb` takes an optional `root_path`, where its root link goes, relative to the base path, e.g. `/docs` on a home page where the root would link to itself ([ea66d00](https://github.com/fuzdev/fuz_ui/commit/ea66d00))
- feat: `Docs` takes an optional `footer` snippet that replaces its default footer, so a site outside the Fuz stack needn't link to fuz.dev ([ea66d00](https://github.com/fuzdev/fuz_ui/commit/ea66d00))
- feat: `Docs` takes an optional `primary_nav` snippet, rendered in the primary nav after the breadcrumb, for links to a site's other sections ([ea66d00](https://github.com/fuzdev/fuz_ui/commit/ea66d00))
- feat: `DocsSecondaryNav` takes optional `header` and `footer` snippets around the tome menu, and `Docs` passes them through as `secondary_nav_header` and `secondary_nav_footer`, in the sidebar and the narrow-screen menu dialog ([ea66d00](https://github.com/fuzdev/fuz_ui/commit/ea66d00))

## 0.210.4

### Patch Changes

- fix: `HueInput` parses with `parse_hue` from `@fuzdev/fuz_util/colors.ts`, so clearing the number field no longer snaps the hue to 0; the `@fuzdev/fuz_util` peer dependency is now `>=0.72.0` ([0b9ad8e](https://github.com/fuzdev/fuz_ui/commit/0b9ad8e))

## 0.210.3

### Patch Changes

- fix: declare the dynamic tags of `TomeSectionHeader`, `TomeHeader`, and `Card` for fuz_css ([e40b2a8](https://github.com/fuzdev/fuz_ui/commit/e40b2a8))

  These components render through `svelte:element`, which fuz_css's extractor
  can't see, so an app with no literal `<h2>` (for example) got no `h2` base
  styles and its section headers fell back to inherited font size. Each now
  declares its styled tags with `@fuz-elements`: `h2 h3 h4` for
  `TomeSectionHeader`, `h1 h2` for `TomeHeader`, and `a` for a linked `Card`.

## 0.210.2

### Patch Changes

- fix: `Docs`'s content min-height uses `100svh` (was `100vh`), so a short docs page no longer scrolls by the toolbar's height on mobile browsers ([76a7c93](https://github.com/fuzdev/fuz_ui/commit/76a7c93))

## 0.210.1

### Patch Changes

- fix: mix component shadows in oklab and mute the empty API search results ([93163aa](https://github.com/fuzdev/fuz_ui/commit/93163aa))

  `Card`, `Dialog`, `DocsPrimaryNav`, and `ProjectLinks` mix their shadows, and
  `Sparkline` its default background, with `color-mix(in oklab, …)` (was
  `in hsl`), matching fuz_css. A shadow color outside sRGB keeps its chroma
  instead of being clipped to sRGB. The no-match messages of `ApiModulesList`
  (was red `negative_60`) and `ApiDeclarationList` (was body text, now worded
  "No declarations match your search.") render in muted `text_70`, since an
  empty search isn't an error.

## 0.210.0

### Minor Changes

- deps: upgrade fuz_css to 0.65.0 with its OKLCH color system ([#133](https://github.com/fuzdev/fuz_ui/pull/133))

  - The `@fuzdev/fuz_css` peer dependency is now `>=0.65.0`.
  - `Theme` is imported from `@fuzdev/fuz_css/variable.ts` (was `theme.ts`).
  - Palette variables follow fuz_css's rename to `--palette_X_NN` (was
    `--color_X_NN`): `Spiders`, `LibraryDetail`'s links, `DocsFooter`'s
    border, and `alert_status_options.help`.
  - `alert_status_options.error` reads the `--negative_50` intent (was
    `--color_c_50`), and `ApiModulesList`'s no-match message takes the
    `negative_60` class (its `color_c` was a no-op).
  - Button palette classes follow the rename to `palette_X` (was `color_X`,
    which no longer resolves): `ColorSchemeInput` and `ThemeInput` take
    `palette_a`, `CopyToClipboard`'s failed state `palette_c`, and
    `ModuleLink`'s Svelte module chips `palette_h`.
  - `DialogContent`'s close button, and the `attrs` handed to a custom
    `close_button` snippet, take `sized_sm` (was `sm`).
  - `Dialog`'s backdrop reads fuz_css's shared `--backdrop_color` (was
    `--dialog_bg`).
  - `HueInput` previews hues in OKLCH, matching fuz_css's hue knobs.
  - `ThemeInput` lists fuz_css's `default_themes`, now base and ledger; the
    low/high contrast themes became fuz_css's `contrast_modifiers`, which
    `ThemeInput` doesn't yet offer.

- feat: add `RadioMenu` and build `ColorSchemeInput` on it ([#133](https://github.com/fuzdev/fuz_ui/pull/133))

  `RadioMenu` is a horizontal menu of joined `menuitemradio` buttons with one
  selected, generic over the option type: `options`, a bindable `value`, a
  `label` function (also the default `title` and key), optional `title` and
  `key` overrides, `onselect`, and a `children` snippet for custom button
  content.

  `ColorSchemeInput` is now a thin `RadioMenu` over `color_schemes`. It looks
  and behaves the same, but its classes are `radio-menu` and
  `radio-menu-item` (was `color-scheme-control` and `color-scheme`), and it
  no longer forwards the `title`, `onselect`, and `children` HTML attributes
  to its `menu`.

### Patch Changes

- fix: update the `logo_tsv` label and `fuz_template` project description ([#133](https://github.com/fuzdev/fuz_ui/pull/133))

  `logo_tsv`'s label reads "drawing a precise line" (was "drawing a
  straight line"), and the `fuz_template` entry in `projects.ts` describes it
  as a web app template with TypeScript + SvelteKit + optional Rust.

## 0.209.0

### Minor Changes

- feat: remove project commit stats, `ProjectActivityChart`, and the `ProjectLinks` sparklines ([0f58cac](https://github.com/fuzdev/fuz_ui/commit/0f58cac))
- chore: rename `logo_fuz_repos` from `logo_fuz_gitops`, and the `fuz_repos` project entry to match (now at repos.fuz.dev) ([c3e4417](https://github.com/fuzdev/fuz_ui/commit/c3e4417))

## 0.208.0

### Minor Changes

- replace the `create_api_search`/`create_module_declaration_search` getter/setter factories with `ApiSearchState`/`DeclarationSearchState` classes — nested `modules`/`declarations` `{all, filtered}` objects flatten to `modules`, `modules_filtered`, `declarations`, `declarations_filtered` (and `all` → `declarations` on `DeclarationSearchState`) ([#140](https://github.com/fuzdev/fuz_ui/pull/140)) ([refactor](https://github.com/fuzdev/fuz_ui/commit/refactor))
- fix: correct `COLOR_SCHEME_SCRIPT_HASH` to match the color-scheme loader in `app.html` and add `COLOR_SCHEME_SCRIPT` ([df102f9](https://github.com/fuzdev/fuz_ui/commit/df102f9))
- feat: adopt svelte-docinfo 0.7 and render its `@internal` and merged-value metadata ([1b7e407](https://github.com/fuzdev/fuz_ui/commit/1b7e407))

  - `Declaration` gains `internal_message` / `is_internal` (from svelte-docinfo's
    `@internal` tag support — a marker, not an exclusion) and `merged_value` (the
    name is importable as a runtime value, not just a type). `DeclarationDetail`
    renders an "internal" chip and message on declarations and members (component
    props deliberately never carry the tag), and a "value + type" chip for merged
    declarations.
  - `Declaration` gains `type_info_expanded` — `type_info` with the alias's
    self-reference stripped from the root — and `DeclarationDetail`'s structured
    type row renders it, so a union alias like `type DialogAlign = 'center' |
'top'` documents its members at its own declaration instead of linking
    circularly to itself.

  The rendered fields shipped in svelte-docinfo 0.6; the dependency range moves
  to `^0.7.0` for its `@mutates` / `{@link}` / `@throws` extraction fixes.

### Patch Changes

- docs: improve footer text for `ProjectLinks` ([6ef1504](https://github.com/fuzdev/fuz_ui/commit/6ef1504))

## 0.207.0

### Minor Changes

- **breaking:** adapt to svelte-docinfo 0.6 ([#139](https://github.com/fuzdev/fuz_ui/pull/139))

  - Rename `Declaration.intersects` to `Declaration.external_types`, following
    the upstream field rename — it lists the external types whose contributions
    are filtered out of `props`/`members`, however the author composed them.
    `DeclarationDetail`'s section heading is now "external types".
  - Rename `Declaration.extends_type` to `Declaration.extends_types`, now
    `Array<string> | undefined` — class `extends` is an array like every other
    heritage field; absent when there is no `extends` clause.
  - `DeclarationDetail` dedupes external types against the inheritance section —
    0.6 records direct external heritage in both `externalTypes` and the
    verbatim `extends`/`implements` clauses.
  - `DeclarationDetail` renders `@default` on function members — 0.6 emits
    `defaultValue` on callable members; the default row was gated on
    `kind === 'variable'`.

  Requires svelte-docinfo >= 0.6.

- feat: render svelte-docinfo's structured `TypeJson` trees in API docs ([#139](https://github.com/fuzdev/fuz_ui/pull/139))

  - New `TypeJsonView` renders a `typeInfo` tree as inline code: `reference`
    nodes and alias-carrying unions/intersections link via `DeclarationLink`
    (module-scoped when the analysis names the declaring module), terminal type
    text stays syntax-highlighted, and punctuation comes from svelte-docinfo's
    `typeJsonToTokens`.
  - `TypeLink` takes an optional `type_info` and delegates to `TypeJsonView`.
  - `DeclarationDetail` threads `typeInfo`/`returnTypeInfo` through every type
    position and adds a structured type row for variable/type declarations.
  - `Declaration` gains `type_info` and `return_type_info` getters.

  Requires svelte-docinfo >= 0.6.

- feat: render `@default` on top-level variable declarations ([#139](https://github.com/fuzdev/fuz_ui/pull/139))

  `Declaration` gains a `default_value` getter and `DeclarationDetail` renders it
  beside the type signature; previously a module-level `@default` documented
  nothing.

### Patch Changes

- fix: tweak layout for items in `ProjectLinks` ([7362ec0](https://github.com/fuzdev/fuz_ui/commit/7362ec0))

## 0.206.9

### Patch Changes

- feat: add `Sparkline` and `ProjectActivityChart` with committed project commit stats ([#137](https://github.com/fuzdev/fuz_ui/pull/137))

## 0.206.8

### Patch Changes

- perf: optimize library helpers ([5f43d45](https://github.com/fuzdev/fuz_ui/commit/5f43d45))
- docs: fuz_css is a semantic-first CSS framework and design system ([a5b3228](https://github.com/fuzdev/fuz_ui/commit/a5b3228))

## 0.206.7

### Patch Changes

- feat: tweak `HueInput` height and padding ([a4330fe](https://github.com/fuzdev/fuz_ui/commit/a4330fe))

## 0.206.6

### Patch Changes

- fix: `ProjectLinks.svelte` repo descriptions ([815bca4](https://github.com/fuzdev/fuz_ui/commit/815bca4))

## 0.206.5

### Patch Changes

- feat: add `logo_tsv` ([#132](https://github.com/fuzdev/fuz_ui/pull/132))

## 0.206.4

### Patch Changes

- fix: `CopyToClipboard` icons ([b9f74ce](https://github.com/fuzdev/fuz_ui/commit/b9f74ce))
- design: remove the animation from `DocsPageLinks` and `DocsMenu` items ([8948175](https://github.com/fuzdev/fuz_ui/commit/8948175))

## 0.206.3

### Patch Changes

- fix: unpublished fuz_docs changes ([632344f](https://github.com/fuzdev/fuz_ui/commit/632344f))

## 0.206.2

### Patch Changes

- chore: hide fuz_docs until it's more developed ([5fe3872](https://github.com/fuzdev/fuz_ui/commit/5fe3872))

## 0.206.1

### Patch Changes

- fix: add `[pre-alpha]` caveat to fuz_app in `ProjectLinks` ([82e4b4c](https://github.com/fuzdev/fuz_ui/commit/82e4b4c))

## 0.206.0

### Minor Changes

- deps: bump mdz peer dep to 0.2 ([5d98b75](https://github.com/fuzdev/fuz_ui/commit/5d98b75))

## 0.205.4

### Patch Changes

- fix: revert `Svg` size change ([fd14472](https://github.com/fuzdev/fuz_ui/commit/fd14472))

## 0.205.3

### Patch Changes

- fix: bump gro to fix published imports ([419bf30](https://github.com/fuzdev/fuz_ui/commit/419bf30))

## 0.205.2

### Patch Changes

- fix: `Svg` fallback size ([fe436a7](https://github.com/fuzdev/fuz_ui/commit/fe436a7))

## 0.205.1

### Patch Changes

- fix: migrate to class composition for SSR compat ([5176d04](https://github.com/fuzdev/fuz_ui/commit/5176d04))

## 0.205.0

### Minor Changes

- feat: extract mdz ([#125](https://github.com/fuzdev/fuz_ui/pull/125))
- fix: bump peer deps and make `@fuzdev/fuz_util` a required peer (was optional) ([#125](https://github.com/fuzdev/fuz_ui/pull/125))

## 0.204.0

### Minor Changes

- feat: fix mixed types for `Alert` and `Card` ([c13d52f](https://github.com/fuzdev/fuz_ui/commit/c13d52f))

### Patch Changes

- feat: support rest props in the appropriate components ([c13d52f](https://github.com/fuzdev/fuz_ui/commit/c13d52f))

## 0.203.1

### Patch Changes

- feat: accept svg data and strings for the `ContextmenuEntry` and `ContextmenuSubmenu` `icon`, rendered via the new shared `ContextmenuIcon`, and make the `ContextmenuTextEntry` `icon` optional ([0afb926](https://github.com/fuzdev/fuz_ui/commit/0afb926))

## 0.203.0

### Minor Changes

- icons: rename `icon_action_local_call`, `icon_action_request_response`, and `icon_action_remote_notification`, dropping `_type` ([4d1ce37](https://github.com/fuzdev/fuz_ui/commit/4d1ce37))
- feat: refactor contextmenu ([#128](https://github.com/fuzdev/fuz_ui/pull/128))
- feat: scope library docs resolution to the rendered library ([143e243](https://github.com/fuzdev/fuz_ui/commit/143e243))

  Breaking: `library_context` now holds a getter (`() => Library`) instead of a `Library`, so consumers stay reactive when the library changes without remounting. Migrate setters:

  ```diff
  -const library = library_context.set(new Library(library_json));
  +const library = new Library(library_json);
  +library_context.set(() => library);
  ```

  and getters:

  ```diff
  -const library = library_context.get();
  +const get_library = library_context.get();
  +const library = $derived(get_library());
  ```

  `LibraryDetail`, `ApiIndex`, and `ApiModule` now project their `library` prop into `library_context` for their subtree, so `ModuleLink`/`DeclarationLink`/`DocsLink` descendants resolve against the rendered library. Aggregators rendering a foreign library no longer need to set the context themselves or key the component on the library.

### Patch Changes

- feat: add `icon_link` ([ffc29ba](https://github.com/fuzdev/fuz_ui/commit/ffc29ba))
- fix: add optional `module_path` to `DeclarationLink` ([c05bd9a](https://github.com/fuzdev/fuz_ui/commit/c05bd9a))
- feat: accept svg for the `ContextmenuTextEntry` `icon` ([6233949](https://github.com/fuzdev/fuz_ui/commit/6233949))
- feat: support svg in `ContextmenuLinkEntry.svelte` ([ffc29ba](https://github.com/fuzdev/fuz_ui/commit/ffc29ba))

## 0.202.0

### Minor Changes

- remove `raw` from `SvgData`, add `style` and `gradient` ([7a57c58](https://github.com/fuzdev/fuz_ui/commit/7a57c58)) ([security](https://github.com/fuzdev/fuz_ui/commit/security))
- feat: add svg icons ([#122](https://github.com/fuzdev/fuz_ui/pull/122))

### Patch Changes

- use `DialogContent` for the `Docs` menu ([237714d](https://github.com/fuzdev/fuz_ui/commit/237714d)) ([refactor](https://github.com/fuzdev/fuz_ui/commit/refactor))

## 0.201.0

### Minor Changes

- use the native `<dialog>` element in `Dialog` ([#71](https://github.com/fuzdev/fuz_ui/pull/71)) ([refactor](https://github.com/fuzdev/fuz_ui/commit/refactor))
  - `Dialog` now renders a native `<dialog>` opened with `showModal()`, so it traps focus, closes on Escape, restores focus, and dims the page natively -- no more `Teleport`
  - breaking: remove the `active` and `container` props, the `Dialogs` component, and the `DialogParams` type and `to_dialog_params` helper
  - breaking: pair `Dialog` with the new `DialogContent` (or render your own surface in `children`); the `children` snippet now receives a context object, so destructure `close` from it: `{#snippet children({close})}`
  - add `Dialog` props `show` (gates rendering), `dismissable` (click-outside-to-close), and `onbeforeclose` (return `false` to veto a close); `<dialog>` attributes forward via rest props
  - add `DialogContent`, the default content surface: a centered `.pane` card with a floating close button -- `pane={false}` for a chromeless surface, `close_button={false}` to drop the button (or pass a `Snippet` to customize it)

## 0.200.0

### Minor Changes

- feat: improve docs components ([#127](https://github.com/fuzdev/fuz_ui/pull/127))

### Patch Changes

- tweak: reorder project links ([8789a43](https://github.com/fuzdev/fuz_ui/commit/8789a43))

## 0.199.0

### Minor Changes

- feat: add `MdzRoot` context provider; switch `mdz_components_context` and `mdz_elements_context` to the getter pattern with ancestor fallback (`set_mdz_context_with_fallback`) ([#121](https://github.com/fuzdev/fuz_ui/pull/121))
- feat: add `vite_plugin_pkg_json` serving a curated `PkgJson` as `'virtual:pkg.json'`, with a `keys` option to widen the served field set ([#126](https://github.com/fuzdev/fuz_ui/pull/126))
- feat: add streaming mdz parser and renderer ([#121](https://github.com/fuzdev/fuz_ui/pull/121))
- feat: rework `Library` for the slimmed `LibraryJson` (`pkg_json`/`source_json` pair) ([#126](https://github.com/fuzdev/fuz_ui/pull/126))

## 0.198.1

### Patch Changes

- feat: add `svelte-docinfo` ([9b666c5](https://github.com/fuzdev/fuz_ui/commit/9b666c5))

## 0.198.0

### Minor Changes

- fix: library links ([31e7620](https://github.com/fuzdev/fuz_ui/commit/31e7620))

## 0.197.0

### Minor Changes

- feat: add `SiteState` and use it to simplify docs component deps ([ab82e08](https://github.com/fuzdev/fuz_ui/commit/ab82e08))

## 0.196.0

### Minor Changes

- feat: add `svelte-docinfo` and remove well-known and library gen ([fe3cca2](https://github.com/fuzdev/fuz_ui/commit/fe3cca2))

## 0.195.1

### Patch Changes

- fix: broken local peer deps ([d9300e3](https://github.com/fuzdev/fuz_ui/commit/d9300e3))

## 0.195.0

### Minor Changes

- feat: extract `svelte-docinfo` ([#107](https://github.com/fuzdev/fuz_ui/pull/107))
- bump node@24.14 ([#107](https://github.com/fuzdev/fuz_ui/pull/107))

## 0.194.0

### Minor Changes

- deps: upgrade fuz_css ([b87cbee](https://github.com/fuzdev/fuz_ui/commit/b87cbee))
- upgrade fuz_css ([#123](https://github.com/fuzdev/fuz_ui/pull/123))

## 0.193.1

### Patch Changes

- fix: change `Spiders` to `pointer-events: none` and support rest args ([0dbbd2f](https://github.com/fuzdev/fuz_ui/commit/0dbbd2f))

## 0.193.0

### Minor Changes

- feat: rename `Tome.name` → `Tome.slug`, add `Tome.title`, prefix tome helpers with `tome_` ([4cbfb3b](https://github.com/fuzdev/fuz_ui/commit/4cbfb3b))

## 0.192.0

### Minor Changes

- use `$state.raw` over `$state` ([69cb802](https://github.com/fuzdev/fuz_ui/commit/69cb802))
- use kebab-case class names ([dce8fdc](https://github.com/fuzdev/fuz_ui/commit/dce8fdc))
- feat: improve csp API ([#124](https://github.com/fuzdev/fuz_ui/pull/124))

  - replace `create_csp_directives` options with three-stage pipeline:
    `replace_defaults` → `extend` → `overrides`
  - remove the trust-level surface: `CspTrustLevel`, `CspSourceSpec`,
    `csp_trust_levels`, `csp_trust_level_value`, `parse_csp_trust_level`,
    `is_csp_trusted`, `csp_directive_required_trust_defaults`. Migrate
    `{source, trust}` entries to per-directive arrays under `extend`.
  - rename `csp_trusted_sources_of_fuzdev` → `csp_directives_of_fuzdev`;
    now a `Partial<CspDirectives>` scoped to `img-src`, `media-src`,
    `font-src`, `connect-src`, `frame-src`, and `frame-ancestors`
    (previously applied to all directives via trust levels — re-add to
    other directives explicitly if you relied on that).
  - per-key `undefined` is a no-op in all three stages; per-key `null` in
    `extend` throws with a pointer to `overrides`
  - friendlier errors for non-object `extend` entries and non-string
    source elements
  - defaults: add `'wasm-unsafe-eval'` to `script-src` and `worker-src`
    (allows WASM compile; `eval` and `new Function` remain blocked); add
    `'data:'` to `media-src`

- feat: add `'wasm-unsafe-eval'` to `script-src` and `worker-src` csp defaults ([e1ea601](https://github.com/fuzdev/fuz_ui/commit/e1ea601))

### Patch Changes

- fix: check contextmenu state item count for `select_last` ([8218072](https://github.com/fuzdev/fuz_ui/commit/8218072))
- fix: preserve `{@link …}` content when reading TSDoc comments ([#124](https://github.com/fuzdev/fuz_ui/pull/124))

## 0.191.4

### Patch Changes

- fix: add `.unstyled` to the `HueInput` label ([23970d1](https://github.com/fuzdev/fuz_ui/commit/23970d1))

## 0.191.3

### Patch Changes

- fix: fuz_docs glyph 📜 ([3e230fb](https://github.com/fuzdev/fuz_ui/commit/3e230fb))

## 0.191.2

### Patch Changes

- add `fuz_app` to `ProjectLinks` ([7fcb15c](https://github.com/fuzdev/fuz_ui/commit/7fcb15c))

## 0.191.1

### Patch Changes

- fix `ProjectLinks` for fuz_docs ([743b134](https://github.com/fuzdev/fuz_ui/commit/743b134))

## 0.191.0

### Minor Changes

- feat: add ids to mdz headers ([#120](https://github.com/fuzdev/fuz_ui/pull/120))
- chore: extract some helpers from `mdz.ts` to `mdz_helpers.ts` ([#120](https://github.com/fuzdev/fuz_ui/pull/120))

### Patch Changes

- chore: optimize mdz parsing ([#119](https://github.com/fuzdev/fuz_ui/pull/119))

## 0.190.0

### Minor Changes

- rename `menuitem` from `menu_item` and upgrade fuz_css ([b85650d](https://github.com/fuzdev/fuz_ui/commit/b85650d))

## 0.189.1

### Patch Changes

- loosen prop types for `PendingButton` ([fe5e456](https://github.com/fuzdev/fuz_ui/commit/fe5e456))

## 0.189.0

### Minor Changes

- rename `ThemeState` from `Themer` ([f6a99d1](https://github.com/fuzdev/fuz_ui/commit/f6a99d1))
- rename `ThemeRoot` from `Themed` ([9d7faa3](https://github.com/fuzdev/fuz_ui/commit/9d7faa3))
- rename `tagline` from `motto` ([553a54d](https://github.com/fuzdev/fuz_ui/commit/553a54d))
- change some APIs to getters to improve reactivity ([#118](https://github.com/fuzdev/fuz_ui/pull/118))

## 0.188.0

### Minor Changes

- rename `csp_of_fuzdev.ts` from `csp_of_ryanatkn.ts` ([e221814](https://github.com/fuzdev/fuz_ui/commit/e221814))
- add vite peer dep ([63826b1](https://github.com/fuzdev/fuz_ui/commit/63826b1))

## 0.187.1

### Patch Changes

- fix and improve `ApiModule` ([e9ffc67](https://github.com/fuzdev/fuz_ui/commit/e9ffc67))

## 0.187.0

### Minor Changes

- change `Library` to export maps directly ([#117](https://github.com/fuzdev/fuz_ui/pull/117))

### Patch Changes

- add an index to API dir paths ([#117](https://github.com/fuzdev/fuz_ui/pull/117))

## 0.186.0

### Minor Changes

- add a lexer-based mdz alternative ([#116](https://github.com/fuzdev/fuz_ui/pull/116))
- feat: add relative path auto-linking and base prop for path resolution ([#115](https://github.com/fuzdev/fuz_ui/pull/115))

## 0.185.2

### Patch Changes

- add `autofocus` attachment ([fbecd93](https://github.com/fuzdev/fuz_ui/commit/fbecd93))

## 0.185.1

### Patch Changes

- fix `ts_helpers.ts` declaration ([c73a22e](https://github.com/fuzdev/fuz_ui/commit/c73a22e))
- strip hyphens from parameters ([1ec7357](https://github.com/fuzdev/fuz_ui/commit/1ec7357))

## 0.185.0

### Minor Changes

- loosen mdz block detection: headings, HR, and codeblocks no longer require blank line separators and can interrupt paragraphs ([#112](https://github.com/fuzdev/fuz_ui/pull/112))
- upgrade peer deps ([d4e7d54](https://github.com/fuzdev/fuz_ui/commit/d4e7d54))

### Patch Changes

- remove `"public": true` from `package.json` ([#112](https://github.com/fuzdev/fuz_ui/pull/112))

## 0.184.0

### Minor Changes

- add `url_prefix` to `Library` for multi-package API docs ([#114](https://github.com/fuzdev/fuz_ui/pull/114))

### Patch Changes

- add `parse_library_url_prefix` ([#114](https://github.com/fuzdev/fuz_ui/pull/114))

## 0.183.2

### Patch Changes

- add more projects to `ProjectLinks` ([60fdd60](https://github.com/fuzdev/fuz_ui/commit/60fdd60))

## 0.183.1

### Patch Changes

- remove @ryanatkn/gro from deps to finish migration to @fuzdev/gro ([599b3b0](https://github.com/fuzdev/fuz_ui/commit/599b3b0))

## 0.183.0

### Minor Changes

- upgrade gro after fuzdev transfer ([1925513](https://github.com/fuzdev/fuz_ui/commit/1925513))

## 0.182.1

### Patch Changes

- improve the `DeclarationDetail` examples rendering ([5193ddd](https://github.com/fuzdev/fuz_ui/commit/5193ddd))

## 0.182.0

### Minor Changes

- add `svelte_preprocess_mdz` ([#111](https://github.com/fuzdev/fuz_ui/pull/111))
- update peer deps ([#111](https://github.com/fuzdev/fuz_ui/pull/111))

## 0.181.1

### Patch Changes

- fix some bg colors ([9de2236](https://github.com/fuzdev/fuz_ui/commit/9de2236))

## 0.181.0

### Minor Changes

- upgrade peer deps ([65faf5a](https://github.com/fuzdev/fuz_ui/commit/65faf5a))

## 0.180.0

### Minor Changes

- upgrade fuz_css ([#110](https://github.com/fuzdev/fuz_ui/pull/110))

## 0.179.0

### Minor Changes

- upgrade fuz_code ([c9fbada](https://github.com/fuzdev/fuz_ui/commit/c9fbada))

## 0.178.2

### Patch Changes

- bump peer deps ([fd85d56](https://github.com/fuzdev/fuz_ui/commit/fd85d56))

## 0.178.1

### Patch Changes

- bump peer deps ([eb20da6](https://github.com/fuzdev/fuz_ui/commit/eb20da6))

## 0.178.0

### Minor Changes

- upgrade fuz_css ([#108](https://github.com/fuzdev/fuz_ui/pull/108))

## 0.177.1

### Patch Changes

- add `fragment` to link component props ([#109](https://github.com/fuzdev/fuz_ui/pull/109))

## 0.177.0

### Minor Changes

- rework library interfaces ([65e4c7d](https://github.com/fuzdev/fuz_ui/commit/65e4c7d))

## 0.176.1

### Patch Changes

- fix source file collection to be properly scoped ([7636cea](https://github.com/fuzdev/fuz_ui/commit/7636cea))

## 0.176.0

### Minor Changes

- improve source analysis and make it less opinionated ([#106](https://github.com/fuzdev/fuz_ui/pull/106))

## 0.175.0

### Minor Changes

- rename repo `fuz.dev` from `www.fuz.dev` ([37ad5fc](https://github.com/fuzdev/fuz_ui/commit/37ad5fc))

## 0.174.0

### Minor Changes

- upgrade gro ([1047623](https://github.com/fuzdev/fuz_ui/commit/1047623))

## 0.173.0

### Minor Changes

- add `vite_plugin_library_well_known` ([#104](https://github.com/fuzdev/fuz_ui/pull/104))
- migrate to rest props pattern from attrs ([#105](https://github.com/fuzdev/fuz_ui/pull/105))

## 0.172.0

### Minor Changes

- remove some logos and rename some identifiers ([#103](https://github.com/fuzdev/fuz_ui/pull/103))
- remove `HiddenPersonalLinks` ([#103](https://github.com/fuzdev/fuz_ui/pull/103))

## 0.171.0

### Minor Changes

- rename `fuz_css_logo` from `moss_logo` ([2b33b74](https://github.com/fuzdev/fuz_ui/commit/2b33b74))

## 0.170.0

### Minor Changes

- migrate to fuzdev and rename to fuz_ui from fuz ([#102](https://github.com/fuzdev/fuz_ui/pull/102))

## 0.169.0

### Minor Changes

- move to fuzdev and rename to fuz_ui from fuz ([3088d89](https://github.com/ryanatkn/fuz/commit/3088d89))

## 0.168.0

### Minor Changes

- upgrade deps ([#101](https://github.com/ryanatkn/fuz/pull/101))

### Patch Changes

- add `filename` option to `library_gen` ([#101](https://github.com/ryanatkn/fuz/pull/101))

## 0.167.0

### Minor Changes

- upgrade belt ([39029f7](https://github.com/ryanatkn/fuz/commit/39029f7))

## 0.166.0

### Minor Changes

- upgrade peer deps ([27b6fa3](https://github.com/ryanatkn/fuz/commit/27b6fa3))

### Patch Changes

- make `optional` optional ([3daec66](https://github.com/ryanatkn/fuz/commit/3daec66))

## 0.165.0

### Minor Changes

- change generated `library_json` interface ([768857a](https://github.com/ryanatkn/fuz/commit/768857a))

## 0.164.0

### Minor Changes

- rename library and source and declaration ([#100](https://github.com/ryanatkn/fuz/pull/100))
- unpublish `package.ts` and replace with `package_gen.ts` ([#99](https://github.com/ryanatkn/fuz/pull/99))

### Patch Changes

- tweak package.ts generated message ([#99](https://github.com/ryanatkn/fuz/pull/99))

## 0.163.0

### Minor Changes

- rename `PasteFromClipboard` prop `onclipboardtext` from `onpaste` to avoid conflict ([515f9d3](https://github.com/ryanatkn/fuz/commit/515f9d3))

## 0.162.1

### Patch Changes

- fix `CopyToClipboard` `children` type ([63efa9c](https://github.com/ryanatkn/fuz/commit/63efa9c))

## 0.162.0

### Minor Changes

- rename `PascalCase` from `Upper_Snake_Case` (lol) ([#98](https://github.com/ryanatkn/fuz/pull/98))

## 0.161.2

### Patch Changes

- fix source dir detection in `module_matches_source` ([548d3a9](https://github.com/ryanatkn/fuz/commit/548d3a9))

## 0.161.1

### Patch Changes

- remove serialized pkg section from `PackageDetail` ([b6d102d](https://github.com/ryanatkn/fuz/commit/b6d102d))

## 0.161.0

### Minor Changes

- rename `tome.Component` from `.component` and make it typesafe ([#97](https://github.com/ryanatkn/fuz/pull/97))

## 0.160.0

### Minor Changes

- use >= for fuz_code peer dep ([8d494ef](https://github.com/ryanatkn/fuz/commit/8d494ef))

## 0.159.1

### Patch Changes

- add fuz_code as a peer dep ([36c52a3](https://github.com/ryanatkn/fuz/commit/36c52a3))

## 0.159.0

### Minor Changes

- change `package_gen_collect_source_files` to return an empty array instead of throwing for no src/lib ([402f22e](https://github.com/ryanatkn/fuz/commit/402f22e))

## 0.158.0

### Minor Changes

- upgrade moss ([6852bfc](https://github.com/ryanatkn/fuz/commit/6852bfc))

### Patch Changes

- use >= for ecosystem peer deps ([6852bfc](https://github.com/ryanatkn/fuz/commit/6852bfc))

## 0.157.0

### Minor Changes

- upstream src_json fully to belt ([816d708](https://github.com/ryanatkn/fuz/commit/816d708))

## 0.156.0

### Minor Changes

- upgrade belt and gro ([9209c75](https://github.com/ryanatkn/fuz/commit/9209c75))

## 0.155.0

### Minor Changes

- rework `@internal` to `@nodocs` and support re-exports in docs ([#96](https://github.com/ryanatkn/fuz/pull/96))

## 0.154.0

### Minor Changes

- change `ts_analyze_identifier`'s interface ([#95](https://github.com/ryanatkn/fuz/pull/95))

### Patch Changes

- support `@internal` tsdoc tag ([#95](https://github.com/ryanatkn/fuz/pull/95))

## 0.153.1

### Patch Changes

- fix `package_gen_helpers.ts` belt import path for belt itself ([7d2fd14](https://github.com/ryanatkn/fuz/commit/7d2fd14))

## 0.153.0

### Minor Changes

- rework some helpers ([#94](https://github.com/ryanatkn/fuz/pull/94))

## 0.152.0

### Minor Changes

- remove outdated and useless `parse_pkg` ([6b704dc](https://github.com/ryanatkn/fuz/commit/6b704dc))

### Patch Changes

- update @sveltejs/package ([c82676e](https://github.com/ryanatkn/fuz/commit/c82676e))

## 0.151.2

### Patch Changes

- fix mdz formatting edge cases ([#93](https://github.com/ryanatkn/fuz/pull/93))

## 0.151.1

### Patch Changes

- fix package gen helper ([8cdae91](https://github.com/ryanatkn/fuz/commit/8cdae91))

## 0.151.0

### Minor Changes

- fix mdz intraword behavior ([#92](https://github.com/ryanatkn/fuz/pull/92))
- upgrade belt and gro ([9f4645a](https://github.com/ryanatkn/fuz/commit/9f4645a))

## 0.150.0

### Minor Changes

- change mdz to accept markdown links but not tsdoc ([#91](https://github.com/ryanatkn/fuz/pull/91))

## 0.149.0

### Minor Changes

- rename `get_maybe` from `maybe_get` ([#90](https://github.com/ryanatkn/fuz/pull/90))
- rename some identifiers with better suffixes ([#90](https://github.com/ryanatkn/fuz/pull/90))
- add dependencies and dependents to `ModuleJson` ([#90](https://github.com/ryanatkn/fuz/pull/90))

### Patch Changes

- public `DocsSearch` ([#90](https://github.com/ryanatkn/fuz/pull/90))

## 0.148.0

### Minor Changes

- break ContextmenuRoot compat with Safari, add ContextmenuRootForSafariCompatibility.svelte ([#86](https://github.com/ryanatkn/fuz/pull/86))
- validate csp `trusted_sources` directives ([#88](https://github.com/ryanatkn/fuz/pull/88))
- change `run` for `EntryState` to be a getter ([#86](https://github.com/ryanatkn/fuz/pull/86))
- rename EcosystemLinks from CommunityLinks ([#87](https://github.com/ryanatkn/fuz/pull/87))
- remove bold styling from the `Alert` ([8ca616b](https://github.com/ryanatkn/fuz/commit/8ca616b))
- upgrade peer deps ([714cdd6](https://github.com/ryanatkn/fuz/commit/714cdd6))
- update peer deps ([f716e28](https://github.com/ryanatkn/fuz/commit/f716e28))
- change from `attrs` props pattern to extending props directly with element attributes ([#85](https://github.com/ryanatkn/fuz/pull/85))

### Patch Changes

- remove old domains from csp ([#86](https://github.com/ryanatkn/fuz/pull/86))

## 0.147.0

### Minor Changes

- upgrade @ryanatkn/moss@0.36 ([#84](https://github.com/ryanatkn/fuz/pull/84))

## 0.146.0

### Minor Changes

- add esm-env peer dep ([#82](https://github.com/ryanatkn/fuz/pull/82))
- upgrade gro ([#83](https://github.com/ryanatkn/fuz/pull/83))

## 0.145.0

### Minor Changes

- remove freeze behavior from csp ([#78](https://github.com/ryanatkn/fuz/pull/78))
- upgrade deps ([#80](https://github.com/ryanatkn/fuz/pull/80))
- upgrade SvelteKit and use `resolve`, bump minimum version to 2.26 ([#79](https://github.com/ryanatkn/fuz/pull/79))

## 0.144.5

### Patch Changes

- loosen `Svg` `fill` prop to be nullable ([6607b03](https://github.com/ryanatkn/fuz/commit/6607b03))

## 0.144.4

### Patch Changes

- chore: tweak "copy text" capitalization ([16bb77a](https://github.com/ryanatkn/fuz/commit/16bb77a))

## 0.144.3

### Patch Changes

- fix: `PendingAnimation` flex class ([1617c87](https://github.com/ryanatkn/fuz/commit/1617c87))

## 0.144.2

### Patch Changes

- fix: make `Contextmenu` attrs override base `class` attribute ([1e74c08](https://github.com/ryanatkn/fuz/commit/1e74c08))
- feat: add `Contextmenu` `tag` prop ([1e74c08](https://github.com/ryanatkn/fuz/commit/1e74c08))

## 0.144.1

### Patch Changes

- feat: add `attrs` to `Contextmenu` ([1b73c63](https://github.com/ryanatkn/fuz/commit/1b73c63))

## 0.144.0

### Minor Changes

- upgrade moss ([9cc1502](https://github.com/ryanatkn/fuz/commit/9cc1502))

## 0.143.0

### Minor Changes

- upgrade gro dep ([6f01882](https://github.com/ryanatkn/fuz/commit/6f01882))

## 0.142.1

### Patch Changes

- tweak `PackageDetail` declarations to not render `'default'` ([f7655b0](https://github.com/ryanatkn/fuz/commit/f7655b0))

## 0.142.0

### Minor Changes

- bump node@22.15 from 22.11 ([commit](https://github.com/ryanatkn/fuz/commit/5eb3485f53c39d6bd748f64bd1c586755950db50)) ([0388e3a](https://github.com/ryanatkn/fuz/commit/0388e3a))

## 0.141.1

### Patch Changes

- add pkg.ts ([dcb7e16](https://github.com/ryanatkn/fuz/commit/dcb7e16))

## 0.141.0

### Minor Changes

- upgrade moss and gro ([#75](https://github.com/ryanatkn/fuz/pull/75)) ([0158616](https://github.com/ryanatkn/fuz/commit/0158616))

## 0.140.1

### Patch Changes

- change `PackageDetail` and `PackageSummary` headers to serif ([dc26875](https://github.com/ryanatkn/fuz/commit/dc26875))

## 0.140.0

### Minor Changes

- upgrade moss@0.27.0 from 0.26.0 ([#74](https://github.com/ryanatkn/fuz/pull/74))

## 0.139.2

### Patch Changes

- add `ImgOrSvg` ([#73](https://github.com/ryanatkn/fuz/pull/73))

## 0.139.1

### Patch Changes

- add `data:` to `media-src` in the default csp ([2947384](https://github.com/ryanatkn/fuz/commit/2947384))

## 0.139.0

### Minor Changes

- rename Docs from Library ([#72](https://github.com/ryanatkn/fuz/pull/72))

## 0.138.0

### Minor Changes

- add the `theming` tome and move the `ThemeRoot` tome to components ([54a8a95](https://github.com/ryanatkn/fuz/commit/54a8a95))

## 0.137.1

### Patch Changes

- fix color-scheme loader script to use a hash ([a68e699](https://github.com/ryanatkn/fuz/commit/a68e699))

## 0.137.0

### Minor Changes

- fix inline theme script with CSP ([#59](https://github.com/ryanatkn/fuz/pull/59))
  - remove `create_theme_style_html`
  - change `COLOR_SCHEME_STORAGE_KEY` value to have a prefix, `'fuz:color-scheme'`
  - rename `theme_state.svelte.ts` from `theme.svelte.ts`
  - add `storage.ts` localStorage helpers

### Patch Changes

- add `csp.ts` module ([#59](https://github.com/ryanatkn/fuz/pull/59))

## 0.136.2

### Patch Changes

- zzz domain ([98dab44](https://github.com/ryanatkn/fuz/commit/98dab44))

## 0.136.1

### Patch Changes

- fix a11y for `ContextmenuRoot` ([820d1b1](https://github.com/ryanatkn/fuz/commit/820d1b1))

## 0.136.0

### Minor Changes

- bump required node version to >=22.11 ([#69](https://github.com/ryanatkn/fuz/pull/69))

### Patch Changes

- add `animation` prop to customize `PendingButton` ([#69](https://github.com/ryanatkn/fuz/pull/69))

## 0.135.0

### Minor Changes

- break: rework `PendingAnimation` to support `inline` variants and custom attrs ([#68](https://github.com/ryanatkn/fuz/pull/68))
- break: automatic `Svg` sizing - the `size` prop now has a default that uses `--size` ([#66](https://github.com/ryanatkn/fuz/pull/66))

## 0.134.0

### Minor Changes

- change dialog to support flexible content layouts without hacks ([#67](https://github.com/ryanatkn/fuz/pull/67))

## 0.133.2

### Patch Changes

- fix `PendingButton` to accept `attrs.title` ([1a94e28](https://github.com/ryanatkn/fuz/commit/1a94e28))
- fix `PendingButton` disabled fallback ([c20bf54](https://github.com/ryanatkn/fuz/commit/c20bf54))
- add default title to `PasteFromClipboard` ([8132235](https://github.com/ryanatkn/fuz/commit/8132235))

## 0.133.1

### Patch Changes

- relax `SvgData` type to accept `null` for all values ([92f5b2a](https://github.com/ryanatkn/fuz/commit/92f5b2a))
- add `icon_button` prop to `CopyToClipboard` ([caddfe8](https://github.com/ryanatkn/fuz/commit/caddfe8))

## 0.133.0

### Minor Changes

- break: add `allow_copying_empty_string` to `CopyToClipboard` and change its default to false ([e2ef554](https://github.com/ryanatkn/fuz/commit/e2ef554))

## 0.132.5

### Patch Changes

- improve inline `Svg` rendering ([612f4dc](https://github.com/ryanatkn/fuz/commit/612f4dc))

## 0.132.4

### Patch Changes

- add logos for AI providers ([#65](https://github.com/ryanatkn/fuz/pull/65))

## 0.132.3

### Patch Changes

- improve `EcosystemLinks` ([25fe36b](https://github.com/ryanatkn/fuz/commit/25fe36b))

## 0.132.2

### Patch Changes

- improve `CopyToClipboard` ([#64](https://github.com/ryanatkn/fuz/pull/64))

## 0.132.1

### Patch Changes

- add `onerror` prop to `PasteFromClipboard` ([68e3c3e](https://github.com/ryanatkn/fuz/commit/68e3c3e))
- fix `.icon_button` for `CopyToClipboard` ([3b2c0c1](https://github.com/ryanatkn/fuz/commit/3b2c0c1))

## 0.132.0

### Minor Changes

- remove classes from props interfaces for attrs ([#63](https://github.com/ryanatkn/fuz/pull/63))
- update ([#63](https://github.com/ryanatkn/fuz/pull/63))
  - change `CopyToClipboard` to pass a status to children
  - change `onclick` to `oncopy`

### Patch Changes

- add `PasteFromClipboard` ([#63](https://github.com/ryanatkn/fuz/pull/63))

## 0.131.6

### Patch Changes

- remove hci.social Mastodon link ([88f1927](https://github.com/ryanatkn/fuz/commit/88f1927))
- improve `CopyToClipboard` style ([#62](https://github.com/ryanatkn/fuz/pull/62))

## 0.131.5

### Patch Changes

- remove funding from `EcosystemLinks` ([e5dab77](https://github.com/ryanatkn/fuz/commit/e5dab77))

## 0.131.4

### Patch Changes

- tweak `PackageDetail` package metadata text ([38f009f](https://github.com/ryanatkn/fuz/commit/38f009f))

## 0.131.3

### Patch Changes

- rearrange `ProjectLinks` ([cf2f5b9](https://github.com/ryanatkn/fuz/commit/cf2f5b9))

## 0.131.2

### Patch Changes

- use Svelte's `on` in `ContextmenuRoot` instead of DOM event API ([#61](https://github.com/ryanatkn/fuz/pull/61))

## 0.131.1

### Patch Changes

- remove Zzz from project links for now ([e342fd8](https://github.com/ryanatkn/fuz/commit/e342fd8))

## 0.131.0

### Minor Changes

- replace `effect_skip` with `effect_with_count` ([#60](https://github.com/ryanatkn/fuz/pull/60))

### Patch Changes

- add `shrink` prop to `Svg` ([fc28782](https://github.com/ryanatkn/fuz/commit/fc28782))

## 0.130.4

### Patch Changes

- remove twitter link and add bluesky ([8f7b211](https://github.com/ryanatkn/fuz/commit/8f7b211))

## 0.130.3

### Patch Changes

- linkify blog in `EcosystemLinks` ([de2652f](https://github.com/ryanatkn/fuz/commit/de2652f))

## 0.130.2

### Patch Changes

- remove spiderspace from `EcosystemLinks` for now ([66f6ec6](https://github.com/ryanatkn/fuz/commit/66f6ec6))

## 0.130.1

### Patch Changes

- fix self dep ([7d54cc3](https://github.com/ryanatkn/fuz/commit/7d54cc3))

## 0.130.0

### Minor Changes

- upgrade peer dep to Svelte 5 ([69acd1d](https://github.com/ryanatkn/fuz/commit/69acd1d))

### Patch Changes

- Updated dependencies [69acd1d]
  - @ryanatkn/fuz@0.130.0

## 0.129.5

### Patch Changes

- Zzz - bot control hq ([8342f98](https://github.com/ryanatkn/fuz/commit/8342f98))

## 0.129.4

### Patch Changes

- remove discord link ([222eb8c](https://github.com/ryanatkn/fuz/commit/222eb8c))

## 0.129.2

### Patch Changes

- relax type of `CopyToClipboard` type `text` to disable when `null` ([87cddf0](https://github.com/ryanatkn/fuz/commit/87cddf0))

## 0.129.1

### Patch Changes

- add logo for `@ryanatkn/belt` ([#58](https://github.com/ryanatkn/fuz/pull/58))

## 0.129.0

### Minor Changes

- upgrade `svelte` ([fbbce1c](https://github.com/ryanatkn/fuz/commit/fbbce1c))

## 0.128.1

### Patch Changes

- update links ([d31974c](https://github.com/ryanatkn/fuz/commit/d31974c))

## 0.128.0

### Minor Changes

- migrate to use `create_context` ([18e94e5](https://github.com/ryanatkn/fuz/commit/18e94e5))

## 0.127.0

### Minor Changes

- optimize icons to use a shared component ([#50](https://github.com/ryanatkn/fuz/pull/50))

## 0.126.0

### Minor Changes

- refine `create_context` API ([#57](https://github.com/ryanatkn/fuz/pull/57))

## 0.125.0

### Minor Changes

- add a `create_context` helper ([#56](https://github.com/ryanatkn/fuz/pull/56))

## 0.124.4

### Patch Changes

- fix library nav highlight ([#55](https://github.com/ryanatkn/fuz/pull/55))

## 0.124.3

### Patch Changes

- fix library layout ([2420668](https://github.com/ryanatkn/fuz/commit/2420668))

## 0.124.2

### Patch Changes

- fix more imports ([7eec3af](https://github.com/ryanatkn/fuz/commit/7eec3af))

## 0.124.1

### Patch Changes

- fix imports ([b23c745](https://github.com/ryanatkn/fuz/commit/b23c745))

## 0.124.0

### Minor Changes

- improve library styles ([#54](https://github.com/ryanatkn/fuz/pull/54))
  - rename `TomeHeader` from `TomeTitle`
  - rename `TomeSectionHeader` from `TomeSubheading`
  - rename `LibraryLink` from `LibraryLinkData`
  - rename `get_tome_by_name` from `get_tome`
  - use belt's `slugify`, which lowercases, and remove `tome.slug` and `tome.pathname`

## 0.123.0

### Minor Changes

- rename `TomeContent` from `TomeContent` ([#53](https://github.com/ryanatkn/fuz/pull/53))
- add snippets to `LibraryContent` to customize the root page and remove the `root_path` prop ([#52](https://github.com/ryanatkn/fuz/pull/52))

## 0.122.1

### Patch Changes

- fix `Breadcrumb` when `base` is defined ([#51](https://github.com/ryanatkn/fuz/pull/51))

## 0.122.0

### Minor Changes

- bump required node version to `20.17` ([7a52122](https://github.com/ryanatkn/fuz/commit/7a52122))

## 0.121.0

### Minor Changes

- upgrade `@ryanatkn/moss@0.15.0` ([91ad06b](https://github.com/ryanatkn/fuz/commit/91ad06b))

## 0.120.11

### Patch Changes

- fix `DialogParams['dialog_props']` type to be partial ([a158542](https://github.com/ryanatkn/fuz/commit/a158542))

## 0.120.10

### Patch Changes

- fix spiders ([e8db76e](https://github.com/ryanatkn/fuz/commit/e8db76e))

## 0.120.9

### Patch Changes

- update earbetter logo again ([47d8f87](https://github.com/ryanatkn/fuz/commit/47d8f87))

## 0.120.8

### Patch Changes

- update `EarbetterLogo` ([#48](https://github.com/ryanatkn/fuz/pull/48))

## 0.120.7

### Patch Changes

- add `onclick` prop to `CopyToClipboard` ([10b7ccc](https://github.com/ryanatkn/fuz/commit/10b7ccc))

## 0.120.6

### Patch Changes

- uncenter breadcrumb text ([953f4fa](https://github.com/ryanatkn/fuz/commit/953f4fa))

## 0.120.5

### Patch Changes

- fix library sidebar nav width ([acfa03d](https://github.com/ryanatkn/fuz/commit/acfa03d))

## 0.120.4

### Patch Changes

- fix shadows after moss upgrade ([b96342f](https://github.com/ryanatkn/fuz/commit/b96342f))

## 0.120.3

### Patch Changes

- migrate svelte:component usage ([299549e](https://github.com/ryanatkn/fuz/commit/299549e))

## 0.120.2

### Patch Changes

- fix sidebar nav text overflow ([2e27112](https://github.com/ryanatkn/fuz/commit/2e27112))

## 0.120.1

### Patch Changes

- update contextmenu events for Svelte 5 ([#47](https://github.com/ryanatkn/fuz/pull/47))

## 0.120.0

### Minor Changes

- simplify `CopyToClipboard` to not include a wrapper ([4abb6ab](https://github.com/ryanatkn/fuz/commit/4abb6ab))

## 0.119.3

### Patch Changes

- fix `CopyToClipboard` text size for non-icons ([3769839](https://github.com/ryanatkn/fuz/commit/3769839))

## 0.119.2

### Patch Changes

- fix `CopyToClipboard` for non-icons ([5f904ee](https://github.com/ryanatkn/fuz/commit/5f904ee))

## 0.119.1

### Patch Changes

- add options to `CopyToClipboard` ([c4bd56e](https://github.com/ryanatkn/fuz/commit/c4bd56e))

## 0.119.0

### Minor Changes

- upgrade `@ryanatkn/moss@0.12` from `0.11.1` ([#46](https://github.com/ryanatkn/fuz/pull/46))

## 0.118.2

### Patch Changes

- fix card shadows ([6517d8c](https://github.com/ryanatkn/fuz/commit/6517d8c))

## 0.118.1

### Patch Changes

- fix shadows ([2bd4177](https://github.com/ryanatkn/fuz/commit/2bd4177))

## 0.118.0

### Minor Changes

- upgrade `@ryanatkn/moss@0.11` from `0.10.1` ([#45](https://github.com/ryanatkn/fuz/pull/45))

### Patch Changes

- add `light` class to `:root` when not auto ([#45](https://github.com/ryanatkn/fuz/pull/45))

## 0.117.0

### Minor Changes

- loosen peer deps temporarily ([ca9a88a](https://github.com/ryanatkn/fuz/commit/ca9a88a))
- rename `contextmenu_state.svelte.ts` from `contextmenu_helpers.svelte.ts` and `ContextmenuState` from `ContextmenuStore` ([ca9a88a](https://github.com/ryanatkn/fuz/commit/ca9a88a))

### Patch Changes

- fix `TomeSectionHeader` layout and add `content_attrs` prop ([ca9a88a](https://github.com/ryanatkn/fuz/commit/ca9a88a))
- fix secondary nav layout for small screens ([ca9a88a](https://github.com/ryanatkn/fuz/commit/ca9a88a))

## 0.116.0

### Minor Changes

- upgrade `@ryanatkn/moss@0.9.0` from `0.8.0` ([54be313](https://github.com/ryanatkn/fuz/commit/54be313))

## 0.115.1

### Patch Changes

- make `@fuzdev/gro` and optional peer dep ([589aef5](https://github.com/ryanatkn/fuz/commit/589aef5))

## 0.115.0

### Minor Changes

- upgrade `@fuzdev/gro@0.133.0` from 0.132.0 ([49b6948](https://github.com/ryanatkn/fuz/commit/49b6948))

## 0.114.0

### Minor Changes

- remove `fuz_config.ts` and replace with `@ryanatkn/fuz_gitops/gitops_config.ts` ([9b74ece](https://github.com/ryanatkn/fuz/commit/9b74ece))

## 0.113.0

### Minor Changes

- rename `FuzRepo` to `FuzRepoConfig` and its `url` property to `repo_url` ([#44](https://github.com/ryanatkn/fuz/pull/44))

## 0.112.0

### Minor Changes

- rework config ([#43](https://github.com/ryanatkn/fuz/pull/43))

## 0.111.0

### Minor Changes

- pin peer deps ([c4a48ea](https://github.com/ryanatkn/fuz/commit/c4a48ea))

## 0.110.4

### Patch Changes

- update Spiderspace logo ([7ea7a85](https://github.com/ryanatkn/fuz/commit/7ea7a85))

## 0.110.3

### Patch Changes

- update Spiderspace logo ([025154c](https://github.com/ryanatkn/fuz/commit/025154c))

## 0.110.2

### Patch Changes

- add alt text to spiderspace logo ([25f5576](https://github.com/ryanatkn/fuz/commit/25f5576))

## 0.110.1

### Patch Changes

- update Spiderspace logo ([346a5b8](https://github.com/ryanatkn/fuz/commit/346a5b8))

## 0.110.0

### Minor Changes

- upgrade `@ryanatkn/moss@0.8.0` from `0.7.1` ([#42](https://github.com/ryanatkn/fuz/pull/42))

## 0.109.0

### Minor Changes

- change `Dialogs.svelte` to take a plain array `stores` prop instead of a store (no more stores!) ([#41](https://github.com/ryanatkn/fuz/pull/41))

## 0.108.7

### Patch Changes

- update earbetter logo ([e3cddc6](https://github.com/ryanatkn/fuz/commit/e3cddc6))

## 0.108.6

### Patch Changes

- add earbetter logo ([6d167fc](https://github.com/ryanatkn/fuz/commit/6d167fc))

## 0.108.5

### Patch Changes

- add fuz logo variants ([9b161c7](https://github.com/ryanatkn/fuz/commit/9b161c7))

## 0.108.4

### Patch Changes

- publish src files ([54ed762](https://github.com/ryanatkn/fuz/commit/54ed762))
- enable tsconfig `declaration` and `declarationMap` ([0f0b344](https://github.com/ryanatkn/fuz/commit/0f0b344))
- add tsconfig `sourceRoot` ([bf9d234](https://github.com/ryanatkn/fuz/commit/bf9d234))

## 0.108.3

### Patch Changes

- add `ProjectLinks.svelte` and use it in `EcosystemLinksPanel.svelte` ([b90fb70](https://github.com/ryanatkn/fuz/commit/b90fb70))

## 0.108.2

### Patch Changes

- add base path hack to `LibraryContent.svelte` ([6b2b337](https://github.com/ryanatkn/fuz/commit/6b2b337))

## 0.108.1

### Patch Changes

- fix word-break on `EcosystemLinks.svelte` ([2a21db8](https://github.com/ryanatkn/fuz/commit/2a21db8))

## 0.108.0

### Minor Changes

- rework `ThemeRoot.svelte` ([#38](https://github.com/ryanatkn/fuz/pull/38))
  - move some helpers from `ThemeRoot.svelte` to `theme.ts`
  - replace `get_theme` and `get_color_scheme` with `get_theme_state`
  - remove `ThemeRootScope.svelte` for now because it's too broken

### Patch Changes

- add `effect_skip` helper ([#36](https://github.com/ryanatkn/fuz/pull/36))
- allow package_json logo to have a starting slash ([bed6aa2](https://github.com/ryanatkn/fuz/commit/bed6aa2))
- fix ssr ([#38](https://github.com/ryanatkn/fuz/pull/38))
- add `EcosystemLinks.svelte`, `EcosystemLinksPanel.svelte`, and `HiddenPersonalLinks.svelte` ([d422d79](https://github.com/ryanatkn/fuz/commit/d422d79))

## 0.107.1

### Patch Changes

- switch to use `esm-env` from `import.meta.env` ([#35](https://github.com/ryanatkn/fuz/pull/35))

## 0.107.0

### Minor Changes

- rename `MdnLink` prop `path` from `href` ([38ee414](https://github.com/ryanatkn/fuz/commit/38ee414))

## 0.106.4

### Patch Changes

- add `GroLogo` ([33009ce](https://github.com/ryanatkn/fuz/commit/33009ce))

## 0.106.3

### Patch Changes

- fix logo size prop ([dc8b326](https://github.com/ryanatkn/fuz/commit/dc8b326))

## 0.106.2

### Patch Changes

- fix logo colors ([619e744](https://github.com/ryanatkn/fuz/commit/619e744))

## 0.106.1

### Patch Changes

- use standard favicon size in `PackageDetail` ([2d7a92f](https://github.com/ryanatkn/fuz/commit/2d7a92f))

## 0.106.0

### Minor Changes

- bump minor for breaking changes ([45ebcbb](https://github.com/ryanatkn/fuz/commit/45ebcbb))

## 0.105.3

### Patch Changes

- add logo for zzz ([#33](https://github.com/ryanatkn/fuz/pull/33))
- add support for `logo` and `logo_alt` in `PackageJson` ([#33](https://github.com/ryanatkn/fuz/pull/33))
- add `sideEffects` to `package.json` ([85b92a8](https://github.com/ryanatkn/fuz/commit/85b92a8))

## 0.105.2

### Patch Changes

- upgrade gro with correctly formatted exports ([f499ced](https://github.com/ryanatkn/fuz/commit/f499ced))

## 0.105.1

### Patch Changes

- downgrade `svelte@5.0.0-next.164` to fix dist types ([1ba6a42](https://github.com/ryanatkn/fuz/commit/1ba6a42))

## 0.105.0

### Minor Changes

- support `node@20.12` and later ([3d29f10](https://github.com/ryanatkn/fuz/commit/3d29f10))

## 0.104.1

### Patch Changes

- downgrade `svelte@5.0.0-next.164` to fix dist types ([5647ac3](https://github.com/ryanatkn/fuz/commit/5647ac3))

## 0.104.0

### Minor Changes

- upgrade `node@22.3` ([#32](https://github.com/ryanatkn/fuz/pull/32))

## 0.103.0

### Minor Changes

- upgrade @fuzdev/gro@0.119 ([d364646](https://github.com/ryanatkn/fuz/commit/d364646))

## 0.102.1

### Patch Changes

- improve `PackageSummary` logo ([#31](https://github.com/ryanatkn/fuz/pull/31))

## 0.102.0

### Minor Changes

- remove `el` from `PendingButton` props in favor of an exported `focus` method ([#29](https://github.com/ryanatkn/fuz/pull/29))

### Patch Changes

- tweak `PackageSummary` styles ([ae718b1](https://github.com/ryanatkn/fuz/commit/ae718b1))

## 0.101.5

### Patch Changes

- add `$bindable` prop `el` to `PendingButton` ([#28](https://github.com/ryanatkn/fuz/pull/28))

## 0.101.4

### Patch Changes

- improve library headings ([#27](https://github.com/ryanatkn/fuz/pull/27))

## 0.101.3

### Patch Changes

- relax `contextmenu_attachment` type to accept `null | undefined` ([#26](https://github.com/ryanatkn/fuz/pull/26))

## 0.101.2

### Patch Changes

- fix: update `text_color` from `color` ([e10330a](https://github.com/ryanatkn/fuz/commit/e10330a))

## 0.101.1

### Patch Changes

- fix: update moss color variable usage ([f8792fa](https://github.com/ryanatkn/fuz/commit/f8792fa))

## 0.101.0

### Minor Changes

- rename ts modules that differ only in case from components ([#24](https://github.com/ryanatkn/fuz/pull/24))
  - `$lib/contextmenu_helpers.svelte.ts` from `$lib/contextmenu.svelte.ts`
  - `$lib/docs_helpers.svelte.ts` from `$lib/docs.svelte.ts`

## 0.100.2

### Patch Changes

- fix: change `svelte` peer dep to `^5.0.0-next.0` from `^5` ([9e40ee2](https://github.com/ryanatkn/fuz/commit/9e40ee2))

## 0.100.1

### Patch Changes

- fix: remove accidental self-dependency ([#23](https://github.com/ryanatkn/fuz/pull/23))

## 0.100.0

### Minor Changes

- fix: pin peer deps for `svelte` and `@sveltejs/kit` ([#22](https://github.com/ryanatkn/fuz/pull/22))

### Patch Changes

- feat: add theme helpers from `@ryanatkn/moss` ([#22](https://github.com/ryanatkn/fuz/pull/22))
- Updated dependencies [401496e]
- Updated dependencies [401496e]
  - @ryanatkn/fuz@0.100.0

## 0.99.4

### Patch Changes

- show shadow on `LibraryPrimaryNav` only when scrolled down the page ([98a2798](https://github.com/ryanatkn/fuz/commit/98a2798))
- Updated dependencies [98a2798]
  - @ryanatkn/fuz@0.99.4

## 0.99.3

### Patch Changes

- fix `TomeSectionHeader` h4 links ([60a6ec1](https://github.com/ryanatkn/fuz/commit/60a6ec1))
- Updated dependencies [60a6ec1]
  - @ryanatkn/fuz@0.99.3

## 0.99.2

### Patch Changes

- fix `TomeSectionHeader` indentation ([4c4c111](https://github.com/ryanatkn/fuz/commit/4c4c111))
- Updated dependencies [4c4c111]
  - @ryanatkn/fuz@0.99.2

## 0.99.1

### Patch Changes

- add support for `tag` prop value `'h4'` to `TomeSectionHeader` ([df0bb3c](https://github.com/ryanatkn/fuz/commit/df0bb3c))
- Updated dependencies [df0bb3c]
  - @ryanatkn/fuz@0.99.1

## 0.99.0

### Minor Changes

- `@ryanatkn/moss@0.2.0` ([72056e3](https://github.com/ryanatkn/fuz/commit/72056e3)) ([upgrade](https://github.com/ryanatkn/fuz/commit/upgrade))

### Patch Changes

- Updated dependencies [72056e3]
  - @ryanatkn/fuz@0.99.0

## 0.98.1

### Patch Changes

- add `@ryanatkn/moss` to peer deps ([5acbaf2](https://github.com/ryanatkn/fuz/commit/5acbaf2))

## 0.98.0

### Minor Changes

- extract @ryanatkn/moss - ([#20](https://github.com/ryanatkn/fuz/pull/20))
  [github.com/ryanatkn/moss/pull/1](https://github.com/ryanatkn/moss/pull/1)

## 0.97.2

### Patch Changes

- improve `PackageDetail` ([b10f1ee](https://github.com/ryanatkn/fuz/commit/b10f1ee))
- Updated dependencies [b10f1ee]
  - @ryanatkn/fuz@0.97.2

## 0.97.1

### Patch Changes

- add `Card` link styling ([470608c](https://github.com/ryanatkn/fuz/commit/470608c))

## 0.97.0

### Minor Changes

- rework logo component APIs ([9222875](https://github.com/ryanatkn/fuz/commit/9222875))

## 0.96.8

### Patch Changes

- update `MossLogo` ([3e035b1](https://github.com/ryanatkn/fuz/commit/3e035b1))

## 0.96.7

### Patch Changes

- add `ZzzLogo` ([dcc26b1](https://github.com/ryanatkn/fuz/commit/dcc26b1))

## 0.96.6

### Patch Changes

- add `MossLogo` ([00edf68](https://github.com/ryanatkn/fuz/commit/00edf68))

## 0.96.5

### Patch Changes

- add `FuzTemplateLogo` ([6e6d7a6](https://github.com/ryanatkn/fuz/commit/6e6d7a6))

## 0.96.4

### Patch Changes

- add `SpiderspaceLogo` ([9b6df0f](https://github.com/ryanatkn/fuz/commit/9b6df0f))

## 0.96.3

### Patch Changes

- improve package components ([b25a4c6](https://github.com/ryanatkn/fuz/commit/b25a4c6))
- add `icon_size_xl3` ([b25a4c6](https://github.com/ryanatkn/fuz/commit/b25a4c6))

## 0.96.2

### Patch Changes

- hoist `repo_name` out of `LibraryContent` ([a7e6c77](https://github.com/ryanatkn/fuz/commit/a7e6c77))

## 0.96.1

### Patch Changes

- allow customizing the library breadcrumb children ([a521537](https://github.com/ryanatkn/fuz/commit/a521537))
- fix `PackageSummary` homepage url ([a521537](https://github.com/ryanatkn/fuz/commit/a521537))

## 0.96.0

### Minor Changes

- rename `Spider` from `FuzLogo` and publish `FuzLogo` and `Spiders` ([0f4908e](https://github.com/ryanatkn/fuz/commit/0f4908e))

## 0.95.0

### Minor Changes

- move theme Svelte helpers to `ThemeRoot.svelte` from `theme.ts` to prepare for Moss ([3ccf53c](https://github.com/ryanatkn/fuz/commit/3ccf53c))

## 0.94.0

### Minor Changes

- - use `:where` in the reset stylesheet to lower specificity of most selectors ([#21](https://github.com/ryanatkn/fuz/pull/21))
  - rename `link_color_selected` from `link_active`
  - remove generic variables to support generic fallbacks:
    - `var(--size)` becomes `var(--size, var(--size_md))`
    - `var(--icon_size)` becomes `var(--icon_size, var(--icon_size_md))`

## 0.93.3

### Patch Changes

- improve specificity of reset CSS by using `:where` instead of `:is` ([215c9d0](https://github.com/ryanatkn/fuz/commit/215c9d0))

## 0.93.2

### Patch Changes

- improve contextmenu api to have more flexible action params ([#19](https://github.com/ryanatkn/fuz/pull/19))

## 0.93.1

### Patch Changes

- fix card styles to workaround a pending Svelte 5 bug ([3f4fbd7](https://github.com/ryanatkn/fuz/commit/3f4fbd7))

## 0.93.0

### Minor Changes

- rename `font_sans` and `font_mono` from `font_family_sans` and `font_family_mono` ([#15](https://github.com/ryanatkn/fuz/pull/15))
- remove `nav` styles ([#15](https://github.com/ryanatkn/fuz/pull/15))
- remove `PageHeader` and `PageFooter` ([#15](https://github.com/ryanatkn/fuz/pull/15))
- remove the `border_radius` variable ([#15](https://github.com/ryanatkn/fuz/pull/15))
- remove `h1-6` `margin-top` and compensate by increasing `margin-bottom` ([#15](https://github.com/ryanatkn/fuz/pull/15))
- upgrade to svelte@5 including many breaking changes to components ([#15](https://github.com/ryanatkn/fuz/pull/15))

  - convert slots to snippets
  - change events to callbacks
  - remove `DevmodeControls`

- change `line_height` vaiables ([#15](https://github.com/ryanatkn/fuz/pull/15))

  - rename `line_height_xs` from `line_height_1`
  - remove `line_height_2`
  - rename `line_height_sm` from `line_height_3`
  - rename `line_height_md` from `line_height_4`
  - rename `line_height_lg` from `line_height_5`
  - remove `line_height_6`
  - rename `line_height_xl` from `line_height_7`

- change shadow variables ([#15](https://github.com/ryanatkn/fuz/pull/15))
  - rename `shadow` to `shadow_md`
  - rename `shadow_inset` to `shadow_inset_md`
  - rename `shadow_inset_active` to `shadow_inset_inverse_md`

### Patch Changes

- add `Details` ([#15](https://github.com/ryanatkn/fuz/pull/15))
- remove `.prose` ([#15](https://github.com/ryanatkn/fuz/pull/15))

  - use `.unstyled` to get the old behavior for `ul|ol|menu`
  - `a` is now the default `diplay: inline` instead of `flex`

- add the `.clickable` semantic class ([#15](https://github.com/ryanatkn/fuz/pull/15))

## 0.92.0

### Minor Changes

- upgrade `@ryanatkn/belt@0.20.10` ([5be586b](https://github.com/ryanatkn/fuz/commit/5be586b))

## 0.91.5

### Patch Changes

- fix `PackageDetail` homepage formatting ([2b22117](https://github.com/ryanatkn/fuz/commit/2b22117))

## 0.91.4

### Patch Changes

- fix `PackageSummary` homepage formatting ([37e6790](https://github.com/ryanatkn/fuz/commit/37e6790))
- make hidden `display: none` higher specificity with `!important` ([948e3e6](https://github.com/ryanatkn/fuz/commit/948e3e6))

## 0.91.3

### Patch Changes

- add `Details` component for lazy loading ([#17](https://github.com/ryanatkn/fuz/pull/17))

## 0.91.2

### Patch Changes

- add float utility classes ([38fa81e](https://github.com/ryanatkn/fuz/commit/38fa81e))

## 0.91.1

### Patch Changes

- publish CHANGELOG.md ([87f6fa0](https://github.com/ryanatkn/fuz/commit/87f6fa0))

## 0.91.0

### Minor Changes

- extract optional stylesheets from `style.css` ([#16](https://github.com/ryanatkn/fuz/pull/16))
- rename `TomeLink` from `LibraryTomeLink` ([#14](https://github.com/ryanatkn/fuz/pull/14))
- - rename `font_sans` variable from `font_family` ([#16](https://github.com/ryanatkn/fuz/pull/16))
  - remove `spaced_hz`, use `mr_lg`
  - remove `spaced`, use `mb_lg`
  - remove `padded` variables, use `p` variants
  - remove `.unspaced` and `.unspaced_hz`
  - rename `w_100` from `width_full` and `h_100` from `height_full`

### Patch Changes

- add `MdnLink`, `MdnLogo`, and `$lib/variable_data.ts` ([#14](https://github.com/ryanatkn/fuz/pull/14))

## 0.90.0

### Minor Changes

- remove variables `icon_size_xl3` and `icon_size_xl4` ([#13](https://github.com/ryanatkn/fuz/pull/13))
- rename variable pattern `xsN` from `Nxs` and `xlN` from `Nxl` ([#13](https://github.com/ryanatkn/fuz/pull/13))
- rename `border_color_N` from `border_N` ([#13](https://github.com/ryanatkn/fuz/pull/13))

## 0.89.0

### Minor Changes

- many potentially-breaking style changes ([#12](https://github.com/ryanatkn/fuz/pull/12))
- rename `StyleVariable` from `ThemeVariable` ([#12](https://github.com/ryanatkn/fuz/pull/12))
- rename `Theme` property `variables` from `items` ([#12](https://github.com/ryanatkn/fuz/pull/12))
- rename some variables ([#12](https://github.com/ryanatkn/fuz/pull/12))
  - `fade_N` from `faded_N`
  - `radius_N` from `border_radius_N`
  - `space_xs5` from `space_xs5`
  - `space_xs4` from `space_xs4`
  - `space_xs3` from `space_xs3`
  - `space_xs2` from `space_xs2`
  - `space_xs` from `space_xs`
  - `space_sm` from `space_sm`
  - `space_md` from `space_md`
  - `space_lg` from `space_lg`
  - `space_xl` from `space_1`
  - `space_xl2` from `space_2`
  - `space_xl3` from `space_3`
  - `space_xl4` from `space_4`
  - `space_xl5` from `space_5`
  - `space_xl6` from `space_6`
  - `space_xl7` from `space_7`
  - `space_xl8` from `space_8`
  - `space_xl9` from `space_9`
  - `size_xl` from `size_1`
  - `size_xl2` from `size_2`
  - `size_xl3` from `size_3`
  - `size_xl4` from `size_4`
  - `size_xl5` from `size_5`
  - `size_xl6` from `size_6`
  - `size_xl7` from `size_7`
  - `size_xl8` from `size_8`
  - `size_xl9` from `size_9`
  - `icon_size_xl` from `icon_size_1`
  - `icon_size_xl2` from `icon_size_2`
  - `icon_size_xl3` from `icon_size_3`
  - `icon_size_xl4` from `icon_size_4`

### Patch Changes

- tweak colors ([#10](https://github.com/ryanatkn/fuz/pull/10))
- rename `TomeLink` from `LibraryVocab` ([#12](https://github.com/ryanatkn/fuz/pull/12))

## 0.88.0

### Minor Changes

- remove `theme_color` from `ThemeRoot` and `THEME_COLOR` ([#9](https://github.com/ryanatkn/fuz/pull/9))
- add suffix `_5` to all base variable names ([#9](https://github.com/ryanatkn/fuz/pull/9))
  - `color_a` to `color_a_5`
  - `color_b` to `color_b_5`
  - `color_c` to `color_c_5`
  - `color_d` to `color_d_5`
  - `color_e` to `color_e_5`
  - `color_f` to `color_f_5`
  - `color_g` to `color_g_5`

### Patch Changes

- add button color classes `.color_a-g` ([#9](https://github.com/ryanatkn/fuz/pull/9))

## 0.87.0

### Minor Changes

- rename colors ([#8](https://github.com/ryanatkn/fuz/pull/8))
  - `color_1` to `color_a_5` and `hue_1` to `hue_a` (primary)
  - `color_2` to `color_b_5` and `hue_2` to `hue_b` (success)
  - `color_3` to `color_d_5` and `hue_3` to `hue_d`
  - `color_4` to `color_e_5` and `hue_4` to `hue_e`
  - `color_5` to `color_c_5` and `hue_5` to `hue_c` (danger)
  - `color_6` to `color_f_5` and `hue_6` to `hue_f`
  - `color_7` to `color_g_5` and `hue_7` to `hue_g`

## 0.86.0

### Minor Changes

- remove `.buttonlike` ([#7](https://github.com/ryanatkn/fuz/pull/7))

## 0.85.0

### Minor Changes

- remove `drop_shadow` and `drop_shadow_lg` variables and ([#1](https://github.com/ryanatkn/fuz/pull/1))
  rename `box_shadow`/`box_shadow_lg` to `shadow`/`shadow_lg`
- add button colors ([#1](https://github.com/ryanatkn/fuz/pull/1))

## 0.84.0

### Minor Changes

- extract package meta and deployments modules to fuz_gitops ([#6](https://github.com/ryanatkn/fuz/pull/6))

## 0.83.2

### Patch Changes

- fix fetch failures ([#5](https://github.com/ryanatkn/fuz/pull/5))

## 0.83.1

### Patch Changes

- publish `PageMenu` ([#4](https://github.com/ryanatkn/fuz/pull/4))

## 0.83.0

### Minor Changes

- add config and deployments feature ([#3](https://github.com/ryanatkn/fuz/pull/3))

## 0.82.0

### Minor Changes

- republish ([#2](https://github.com/ryanatkn/fuz/pull/2))

## 0.81.0

### Minor Changes

- unpublish package.ts ([3300d01](https://github.com/ryanatkn/fuz/commit/3300d01))

## 0.80.1

### Patch Changes

- add orc ([4f8617d](https://github.com/ryanatkn/fuz/commit/4f8617d))

## 0.80.0

### Minor Changes

- fix `.prose` button margins ([e651cc6](https://github.com/ryanatkn/fuz/commit/e651cc6))

## 0.79.3

### Patch Changes

- fix table head text alignment ([558a22d](https://github.com/ryanatkn/fuz/commit/558a22d))

## 0.79.2

### Patch Changes

- fix a name ([b7d77c5](https://github.com/ryanatkn/fuz/commit/b7d77c5))

## 0.79.1

### Patch Changes

- upgrade deps ([534e204](https://github.com/ryanatkn/fuz/commit/534e204))

## 0.79.0

### Minor Changes

- upgrade deps ([1265ae7](https://github.com/ryanatkn/fuz/commit/1265ae7))

## 0.78.0

### Minor Changes

- use `ProperSnakes` ([39e2af5](https://github.com/ryanatkn/fuz/commit/39e2af5))

## 0.77.1

### Patch Changes

- add `"public": true,` to `package.json` ([ea562c5](https://github.com/ryanatkn/fuz/commit/ea562c5))

## 0.77.0

### Minor Changes

- remove unused `ThemeStateParams` ([305546f](https://github.com/ryanatkn/fuz/commit/305546f))

### Patch Changes

- upgrade gro to fix `package.ts` ([74a56e7](https://github.com/ryanatkn/fuz/commit/74a56e7))

## 0.76.0

### Minor Changes

- upgrade gro with `modules` added to `package.json` ([4829675](https://github.com/ryanatkn/fuz/commit/4829675))

## 0.75.4

### Patch Changes

- fix textarea padding ([2ed6d56](https://github.com/ryanatkn/fuz/commit/2ed6d56))

## 0.75.3

### Patch Changes

- cleanup css ([a61c032](https://github.com/ryanatkn/fuz/commit/a61c032))

## 0.75.2

### Patch Changes

- upgrade gro to add svelte default imports ([870d1a1](https://github.com/ryanatkn/fuz/commit/870d1a1))

## 0.75.1

### Patch Changes

- fix input padding and line-height ([1814ae7](https://github.com/ryanatkn/fuz/commit/1814ae7))

## 0.75.0

### Minor Changes

- rename `Theme` property `items` from `variables` ([0756d97](https://github.com/ryanatkn/fuz/commit/0756d97))

## 0.74.0

### Minor Changes

- improve base styles in reference to CSS resets ([d8ab48d](https://github.com/ryanatkn/fuz/commit/d8ab48d))
  - set base `--line_height` to `normal` and override for `.prose` and some elements
  - set height for `body` to `100vh`
  - simplify default `--font_sans`

### Patch Changes

- add variables `--line_height_xs-xl` ([d8ab48d](https://github.com/ryanatkn/fuz/commit/d8ab48d))

## 0.73.0

### Minor Changes

- rename theme property `summary` from `comment` to match ActivityStreams ([e747fd8](https://github.com/ryanatkn/fuz/commit/e747fd8))

### Patch Changes

- publish $routes/package.ts ([beb1ac2](https://github.com/ryanatkn/fuz/commit/beb1ac2))

## 0.72.1

### Patch Changes

- add .p_xl2-5 helper classes ([e6872f0](https://github.com/ryanatkn/fuz/commit/e6872f0))

## 0.72.0

### Minor Changes

- rename xl vars to drop the xl, so `_xlX` becomes `_X` and `_xl` becomes `_1` ([6540471](https://github.com/ryanatkn/fuz/commit/6540471))

## 0.71.0

### Minor Changes

- unpublish `packages` json and task ([faf3063](https://github.com/ryanatkn/fuz/commit/faf3063))

## 0.70.3

### Patch Changes

- remove `@sveltejs/kit` peer dep ([5d3090c](https://github.com/ryanatkn/fuz/commit/5d3090c))

## 0.70.2

### Patch Changes

- remove `@ryanatkn/belt` dependency ([0d033d3](https://github.com/ryanatkn/fuz/commit/0d033d3))

## 0.70.1

### Patch Changes

- add peer deps ([fb47615](https://github.com/ryanatkn/fuz/commit/fb47615))

## 0.70.0

### Minor Changes

- extract contextmenu ([ddb3bf1](https://github.com/ryanatkn/fuz/commit/ddb3bf1))
- upgrade to @fuzdev/gro from @feltjs/gro ([e802137](https://github.com/ryanatkn/fuz/commit/e802137))
- upgrade `@ryanatkn/belt@0.15.0` from `0.13.1` ([ddb3bf1](https://github.com/ryanatkn/fuz/commit/ddb3bf1))

### Patch Changes

- fix theme meta tags ([ddb3bf1](https://github.com/ryanatkn/fuz/commit/ddb3bf1))

## 0.69.1

### Patch Changes

- upgrade @ryanatkn/belt ([017ebe6](https://github.com/ryanatkn/fuz/commit/017ebe6))

## 0.69.0

### Minor Changes

- fix some snake_cases ([0a1c4d7](https://github.com/ryanatkn/fuz/commit/0a1c4d7))

## 0.68.0

### Minor Changes

- upgrade deps and switch to `snake_case` ([e159ea3](https://github.com/ryanatkn/fuz/commit/e159ea3))

## 0.67.0

### Minor Changes

- www.fuz.dev ([861180a](https://github.com/ryanatkn/fuz/commit/861180a))
- rename to `@ryanatkn/fuz` ([0287a9b](https://github.com/ryanatkn/fuz/commit/0287a9b))

## 0.66.2

### Patch Changes

- upgrade gro and felt-mural ([#348](https://github.com/ryanatkn/fuz/pull/348)) ([e49ce5d2](https://github.com/ryanatkn/fuz/commit/e49ce5d2))

## 0.66.1

- remove a SvelteKit import as a workaround to tests failing
  ([commit](https://github.com/ryanatkn/fuz/commit/ee1c3739c99b2054b8f07014fa68977827fb592a))

## 0.66.0

- **break**: fix contextmenu for iOS
  ([#314](https://github.com/ryanatkn/fuz/pull/314),
  [#319](https://github.com/ryanatkn/fuz/pull/319))

## 0.65.4

- improve `ColorSchemeInput`
  ([commit](https://github.com/ryanatkn/fuz/commit/028a62992cfee8375c0597247b7f74b78cd37727))

## 0.65.3

- fix `aside:hover` style
  ([commit](https://github.com/ryanatkn/fuz/commit/2d21458c3198522af6e520630941f21d5ca4edfd))

## 0.65.2

- tweak `.selectable.selected` style
  ([commit](https://github.com/ryanatkn/fuz/commit/f6167c678d4f1438a29d0ef4b3939382ef0d573a))

## 0.65.1

- fix `.chip` `font-weight`
  ([#346](https://github.com/ryanatkn/fuz/pull/346))

## 0.65.0

- **break**: remove the `highlighted` prop of `Code`, use `lang={null}` instead
  ([#337](https://github.com/ryanatkn/fuz/pull/337))
- **break**: rename `Alert` from `Message`
  ([#339](https://github.com/ryanatkn/fuz/pull/339))
- add `inline` prop to `Code`
  ([#337](https://github.com/ryanatkn/fuz/pull/337))
- add classes `.inline`, `.inline_block`, `.block`, `.flex`, and `.flex_1`
  ([#337](https://github.com/ryanatkn/fuz/pull/337))
- add `--radius_xs2`
  ([#342](https://github.com/ryanatkn/fuz/pull/342))

## 0.64.0

- **break**: rename `PendingButton` prop `buttonAttrs` to `attrs`
  ([#336](https://github.com/ryanatkn/fuz/pull/336))
- add props `title` and `disabled` to `PendingButton`
  ([#336](https://github.com/ryanatkn/fuz/pull/336))

## 0.63.0

- **break**: upgrade dep `@ryanatkn/belt@0.9.0`
  ([#326](https://github.com/ryanatkn/fuz/pull/326))
- **break**: remove the keyboard shortcut that opens the contextmenu
  ([#315](https://github.com/ryanatkn/fuz/pull/315))
- **break**: remove the helper classes for colors and background colors:
  `.color_bg`, `.color_fg`, `.color_N`, `.bg_color_N`,
  `.bg`, `.fg`, `.bg_N`, `.fg_N`, `.darken_N`, and `.lighten_N`
  ([#324](https://github.com/ryanatkn/fuz/pull/324))
- **break**: change the `.icon_button` size to match `--input_height`
  ([#318](https://github.com/ryanatkn/fuz/pull/318))
- **break**: replace `scoped` behavior of `ThemeRoot` with `ThemeRootScope`, publish it,
  and revamp the API of `ThemeRoot`
  ([#317](https://github.com/ryanatkn/fuz/pull/317),
  [#318](https://github.com/ryanatkn/fuz/pull/318))
- **break**: remove `PendingButton` usage of `$$restProps`, use `buttonAttrs` prop instead
  ([#330](https://github.com/ryanatkn/fuz/pull/330))
- fix theme when SSR is disabled
  ([#317](https://github.com/ryanatkn/fuz/pull/317))
- add and publish `@ryanatkn/fuz/CopyToClipboard.svelte`
  ([#318](https://github.com/ryanatkn/fuz/pull/318))
- publish `$lib/prism.css`
  ([#318](https://github.com/ryanatkn/fuz/pull/318))
- add more readable dark mode text colors
  ([#327](https://github.com/ryanatkn/fuz/pull/327))
- add `attrs` prop to `PendingAnimation`
  ([#327](https://github.com/ryanatkn/fuz/pull/327))
- improve `HueInput` a11y
  ([#334](https://github.com/ryanatkn/fuz/pull/334))
- add and publish `$lib/Card.svelte`
  ([#332](https://github.com/ryanatkn/fuz/pull/332))
- publish `@ryanatkn/fuz_code/Code.svelte` and `$lib/prism.css`
  ([#331](https://github.com/ryanatkn/fuz/pull/331))

## 0.62.0

- **break**: remove `Whiteboard`, use `@feltjs/felt-mural` instead
  ([#312](https://github.com/ryanatkn/fuz/pull/312))
- improve prose styles for `ul`, `ol`, and `menu`
  ([#313](https://github.com/ryanatkn/fuz/pull/313))

## 0.61.0

- **break**: rename the `ThemeInput` prop `theme` to `selected_theme`
  and make it and `themes` optional
  ([#310](https://github.com/ryanatkn/fuz/pull/310))

## 0.60.2

- improve defaults of `ColorSchemeInput` and `ThemeInput`
  ([commit](https://github.com/ryanatkn/fuz/commit/3b1d6fb03f25ce0eec4046c2cac993c6dc475d41))

## 0.60.1

- add store defaults for `ColorSchemeInput` and `ThemeInput`
  ([commit](https://github.com/ryanatkn/fuz/commit/5fcf82ae333a5a34e734f190d5050ab760d79729))

## 0.60.0

- **break**: change `ThemeRoot` to initialize the color scheme from `localStorage`
  and add helpers `get_color_scheme` and `set_color_scheme`,
  and rename its `sync` prop to `sync_color_scheme`
  ([#308](https://github.com/ryanatkn/fuz/pull/308))
- **break**: rename the `ColorSchemeInput` prop `color_scheme` to `selected_color_scheme`
  to match `ThemeInput`
  ([#308](https://github.com/ryanatkn/fuz/pull/308))

## 0.59.0

- **break**: remove `Dialog` `.pane` wrapper
  ([#307](https://github.com/ryanatkn/fuz/pull/307))
- **break**: remove the `max-width` of `.pane`
  ([#307](https://github.com/ryanatkn/fuz/pull/307))
- fix dialog and contextmenu stacking
  ([#307](https://github.com/ryanatkn/fuz/pull/307))

## 0.58.1

- fix the `.chip` background
  ([commit](https://github.com/ryanatkn/fuz/commit/4c82f4f7fa8b7687ee304b5ac45fb1dfbdd0a957))

## 0.58.0

- **break**: remove root exports, change to supporting only full paths
  ([commit](https://github.com/ryanatkn/fuz/commit/299ceae2dd08393f2e75038638593ea7547da7df))

## 0.57.0

- **break**: tweak some styles and components
  ([#306](https://github.com/ryanatkn/fuz/pull/306))
  - make `ColorSchemeInput` sync by default
  - rename `--button_color` to `--button_bg`, `--button_hover` to `--button_bg_hover`,
    `--button_active` to `--button_bg_active`, and `--button_disabled` to `--button_bg_disabled`
  - replace `--icon_X` with `--icon_size_X`
  - add `enable_editing` to `ThemeInput`
  - add `.formatted` CSS helper class
  - add `.chip` CSS helper class
  - add `.spaced`, `.unspaced`, and `.unspaced_hz` CSS helper classes

## 0.56.0

- **break**: add support for dark mode and systems for color-scheme and theme
  ([#247](https://github.com/ryanatkn/fuz/pull/247))
  - add and publish `$lib/theme.css` - default usage imports it alongside `$lib/style.css`
  - add and publish `$lib/theme.ts` with `create_theme_setup_script` for setting up the color scheme
  - add and publish `$lib/themes.ts` with the default theme data,
    including the base theme along with low and high contrast themes
  - add and publish `$lib/variables.ts` with the default `StyleVariable` data
  - add and publish `$lib/ThemeRoot.svelte` for mounting a theme to the page or a part of it
  - add and publish `$lib/ColorSchemeInput.svelte`
  - remove the `error` param from `createContextmenu` and add the `contextmenu.error` store
  - rename `.prose` from `.markup`
  - replace `--active_color` and `--active_color_b_5` with `--color_N`
  - rename `--button_color_X` to `--button_X`, `--border_color_X` to `--border_X`,
    and `--link_color_X` to `--link_X`
  - replace `--text_color_light` and `--text_color_lighter` with
    `--text_2` and `--text_3`, and add `--text_1`
  - replace `--green`, `--blue`, `--purple`, `--orange`, `--red`, `--brown`,
    and `--pink` with `--color_N`
  - replace `--border_color_darker`, `--border_color_dark`, `--border_color_medium`,
    `--border_color_light`, and `--border_color_lighter` with `--border_color_N`
  - replace `--icon_size_X` with `--icon_X` (reverted in 0.57.0)
  - remove `--color_N_lightness` and `--color_N_saturation`
  - rename `--color_N_hue` to `--hue_N`
  - remove `--black` and its pieces
  - remove `--error_color` and `--help_color`
  - remove `--tint_lightness`, `--tint_lightness_N`, `--tint_light`, `--tint_lighter`,
    `--tint_darker`, and `--tint_overlay`, use `--bg_X` and `--fg_X` instead
  - remove `--border_style_N`, `--border_alert`, and `--border_help`
  - remove `--active_saturation_bg_light`, `--active_lightness_bg_light`, `--active_alpha_bg_light`
  - remove `.centered-hz`, use `.box.row` instead
  - remove `--shadow`
  - remove `--button_color_dark`, `--button_color_darker`,
    `--button_color_light`, and `--button_color_lighter`
  - remove `--overlay_bg` and add `--dialog_bg` to the `Dialog` component
  - rename `--input_bg` from `--input_bg_color`
  - rename `.centered-text` to `.text_align_center`
  - remove `.plain-button`, use `.plain` on `button` instead
  - rename `.w-full` to `.width_full` and `.h-full` to `.height_full`
  - snake_case `.padded-X` to `.p_X` and `.icon-button` to `.icon_button`
  - rename `--shadow_dark` and `--shadow_dark` to `--shadow_lg`
    and `--shadow_lg`
  - drop the `font_` from `--font_size_X` (later changed to `size_`, see below)
  - rename `.column` to `.width_md` and `.column-sm` to `.width_sm`
  - rename `--column_width` to `--distance_md` and `--column_width_sm` to `--distance_sm`
  - rename `--link_text_decoration` to `--text_decoration` and
    `--link_text_decoration_X` to `--text_decoration_X`
  - rename `DialogData` to `DialogParams`
  - add `--fg` and `--fg_N`
  - add `--bg_N`
  - rename `.centered` to `.box`
  - add `.wrap` and `.nowrap` (the former is flexbox, the latter is text)
  - add `.text_align_right`
  - add `--outline_width_1` to accompany 2 and 3
- **break**: more style changes
  ([#304](https://github.com/ryanatkn/fuz/pull/304))
  - publish `$lib/ThemeInput.svelte`
  - rename `--font_X` to `--size_X`
  - rename `--input_padding_v` to `--input_padding_y` and
    `--input_padding_h` to `--input_padding_x` to disambiguate the `h`
    being "horizontal" versus the incorrect but similar "height"
  - change borders to use alpha so they stack with backgrounds

## 0.55.1

- fix root exports
  ([commit](https://github.com/ryanatkn/fuz/commit/62da32e4e48e2d51d95ee413d2585e87a8146036))

## 0.55.0

- **break**: change root exports to include no Svelte files,
  requiring the restructuring of `contextmenu` component dependencies
  ([#302](https://github.com/ryanatkn/fuz/pull/302))
- **break**: rename `ContextmenuLink.svelte` to `ContextmenuLinkEntry.svelte`
  ([#302](https://github.com/ryanatkn/fuz/pull/302))

## 0.54.2

- add `--whiteboard_bg` to replace the `Whiteboard`'s usage of `--bg`
  ([#300](https://github.com/ryanatkn/fuz/pull/300))
- fix contextmenu reactivity, support contextmenu component duplicates, and add `.chevron`
  ([#299](https://github.com/ryanatkn/fuz/pull/299))
- add and export `ContextmenuActionParams` type
  ([#298](https://github.com/ryanatkn/fuz/pull/298))

## 0.54.1

- add contextmenu and `.menu-item`
  ([#293](https://github.com/ryanatkn/fuz/pull/293))
- relax the type of `Dialog`'s `close` from `MouseEvent` to `Event`
  ([#295](https://github.com/ryanatkn/fuz/pull/295))

## 0.54.0

- **break**: improve dialog types, remove the dialog schema, and add the type-safe `toDialogData`
  ([#294](https://github.com/ryanatkn/fuz/pull/294))
- upgrade deps
  ([#294](https://github.com/ryanatkn/fuz/pull/294))

## 0.53.0

- **break**: upgrade deps
  ([#291](https://github.com/ryanatkn/fuz/pull/291))

## 0.52.2

- change the `Dialog` `close` event param to be optional
  ([commit](https://github.com/ryanatkn/fuz/commit/0e1902c162e3da6730c86e68c6d2987118f50691))

## 0.52.1

- add `close` to `Dialog` slot
  ([commit](https://github.com/ryanatkn/fuz/commit/4de4ef0ab766dd2104817a68ab9fd21842378862))

## 0.52.0

- **break**: rename `purple` CSS variables from `violet`, because of the overlap with `pink`
  ([#289](https://github.com/ryanatkn/fuz/pull/289))
- add syntax highlighting to the library on the website
  ([#288](https://github.com/ryanatkn/fuz/pull/288))

## 0.51.1

- style the `option` element
  ([commit](https://github.com/ryanatkn/fuz/commit/8bf30d8d54982d711480f3ab9222d0825368aaac))

## 0.51.0

- **break**: upgrade to Node 18.14
  ([#287](https://github.com/ryanatkn/fuz/pull/287))
- **break**: change `Surface` to default `cancelOnLeave` to `true`
  ([commit](https://github.com/ryanatkn/fuz/commit/9fac84fec3aeb91b74a8a20f08af8dd00cc064b0))

## 0.50.2

- upgrade `@ryanatkn/belt@0.7.5`
  ([commit](https://github.com/ryanatkn/fuz/commit/96bd481228618e07ad206e0148687c320bb9a132))

## 0.50.1

- upgrade `@ryanatkn/belt@0.7.4`
  ([commit](https://github.com/ryanatkn/fuz/commit/c78755d867acb0e0d372afda8be80b7c18904d5a))

## 0.50.0

- **break**: upgrade `@ryanatkn/belt@0.7.3`

## 0.49.1

- add `pointing` to `Surface`
  ([commit](https://github.com/ryanatkn/fuz/commit/9fe2722d153c7084d0e0d668463c5a263bbdff1f))
- change `Surface` to not block the contextmenu;
  might need to revert and fix mobile some other way
  ([commit](https://github.com/ryanatkn/fuz/commit/9fe2722d153c7084d0e0d668463c5a263bbdff1f))

## 0.49.0

- **break**: upgrade `@ryanatkn/belt@0.6.0`
  ([commit](https://github.com/ryanatkn/fuz/commit/14bf20c5f642588797f1611021899e480632ae9a))
- add pen brush to whiteboard
  ([#286](https://github.com/ryanatkn/fuz/pull/286))

## 0.48.2

- fix radio button style
  ([#285](https://github.com/ryanatkn/fuz/pull/285))

## 0.48.1

- add and publish component `Redirect.svelte`
  ([#284](https://github.com/ryanatkn/fuz/pull/284))

## 0.48.0

- **break**: change `.markup` to apply no `display` property and remove its `width: 100%`
  ([#281](https://github.com/ryanatkn/fuz/pull/281))
- add utility classes `.width_full` and `.height_full`
  ([#281](https://github.com/ryanatkn/fuz/pull/281))

## 0.47.1

- add [the whiteboard sketch](https://www.felt.dev/sketch/whiteboard)
  with the published components `Whiteboard.svelte`, `Surface.svelte`, and `Scaled.svelte`
  ([#269](https://github.com/ryanatkn/fuz/pull/269),
  [#274](https://github.com/ryanatkn/fuz/pull/274))
- style the `aside` element
  ([#275](https://github.com/ryanatkn/fuz/pull/275))
- delete GOVERNANCE.md for the meta-project `@feltjs/felt`'s
  [GOVERNANCE.md](https://github.com/feltjs/felt/blob/main/GOVERNANCE.md)
  ([#278](https://github.com/ryanatkn/fuz/pull/278))

## 0.47.0

- **break**: rename to `@ryanatkn/fuz` and upgrade deps
  ([#271](https://github.com/ryanatkn/fuz/pull/271))

## 0.46.0

- **break**: upgrade deps
  ([#270](https://github.com/ryanatkn/fuz/pull/270))

## 0.45.1

- support stacking dialogs
  ([#268](https://github.com/ryanatkn/fuz/pull/268))
- add `.ellipsis` CSS utility class
  ([#267](https://github.com/ryanatkn/fuz/pull/267))

## 0.45.0

- **break**: move `lib/dialog/` stuff to `lib/`
  ([#264](https://github.com/ryanatkn/fuz/pull/264))

## 0.44.0

- **break**: remove peer dependencies
  ([#263](https://github.com/ryanatkn/fuz/pull/263))

## 0.43.0

- **break**: move all of `ui/` into the base directory
  ([#261](https://github.com/ryanatkn/fuz/pull/261))
- **break**: remove `util/` directory;
  use [`@ryanatkn/belt`](https://github.com/ryanatkn/belt) instead
  ([#260](https://github.com/ryanatkn/fuz/pull/260))
- uncenter the `legend` element
  ([#259](https://github.com/ryanatkn/fuz/pull/259))
- export everything from the root (we can because it's all browser-and-SSR-friendly)

## 0.42.0

- **break**: remove export `util/async.ts` from `index.ts`
  ([#256](https://github.com/ryanatkn/fuz/pull/256))
- **break**: remove `Falsy` from `util/types.ts`
  ([#256](https://github.com/ryanatkn/fuz/pull/256))
- stop truncating unhandled error messages
  ([#258](https://github.com/ryanatkn/fuz/pull/258))

## 0.41.5

- improve default form spacing
  ([#255](https://github.com/ryanatkn/fuz/pull/255))

## 0.41.4

- add default styles for the `legend` element and tweak form layouts
  ([#254](https://github.com/ryanatkn/fuz/pull/254))

## 0.41.3

- add `line-height` to fix `input`, `textarea`, and `select`
  ([#253](https://github.com/ryanatkn/fuz/pull/253))

## 0.41.2

- change `unwrap` to throw a `ResultError` instead of a plain `Error`, forwarding the `result`
  ([#252](https://github.com/ryanatkn/fuz/pull/252))

## 0.41.1

- fix type of log prefixes and suffixes
  ([#246](https://github.com/ryanatkn/fuz/pull/246))

## 0.41.0

- **break**: rename `DevLogger` to `BaseLogger`
  ([#244](https://github.com/ryanatkn/fuz/pull/244))
- **break**: share prefix/suffix state between `Logger` and `SystemLogger` by default
  ([#244](https://github.com/ryanatkn/fuz/pull/244))
- add `Logger.prefixes`, `Logger.suffixes`, `SystemLogger.prefixes`,
  and `SystemLogger.suffixes` for simpler global configuration
  ([#244](https://github.com/ryanatkn/fuz/pull/244))
- tweak styles for `label.row` and `button.inline`
  ([#245](https://github.com/ryanatkn/fuz/pull/245))

## 0.40.1

- no-op republish attempt

## 0.40.0

- **break**: change `Logger` prefixes and suffixes to print the return value of functions
  ([#243](https://github.com/ryanatkn/fuz/pull/243))
- fix scrollbar for `Dialog.svelte`
  ([#242](https://github.com/ryanatkn/fuz/pull/242))

## 0.39.1

- add `null` to the type of the `FeltWindowHost.svelte` `tenant` prop
  ([#241](https://github.com/ryanatkn/fuz/pull/241))

## 0.39.0

- **break**: upgrade SvelteKit peer dep to `>=1.0.0-next.454`
  ([#239](https://github.com/ryanatkn/fuz/pull/239),
  [#237](https://github.com/ryanatkn/fuz/pull/237))
- **break**: require the `tenant` prop for `FeltWindowHost.svelte` instead of autodetecting
  ([#238](https://github.com/ryanatkn/fuz/pull/238))
- add the `target_origin` prop to `FeltWindowHost.svelte`
  ([#238](https://github.com/ryanatkn/fuz/pull/238))
- fix timeout bug in `FeltWindowTenant.svelte`
  ([#238](https://github.com/ryanatkn/fuz/pull/238))
- add `removeUnordered` helper to `util/array.ts`
  ([#240](https://github.com/ryanatkn/fuz/pull/240))

## 0.38.0

- **break**: remove `key` from `FeltWindowHost.svelte` and `FeltWindowTenant.svelte`
  ([#236](https://github.com/ryanatkn/fuz/pull/236))

## 0.37.0

- **break**: implement the basic window host and tenant system
  in `FeltWindowHost.svelte` and
  rename `FeltWindowTenant.svelte` from `FeltWindowGuest.svelte`
  ([#235](https://github.com/ryanatkn/fuz/pull/235))

## 0.36.0

- **break**: overhaul styles
  ([#224](https://github.com/ryanatkn/fuz/pull/224))
  - remove `--input_border_width` - use `--border_width` instead
  - remove `--border` - use each variable directly instead so they can be overidden
  - remove `--icon_max` - use `--icon_size_xl4` instead
  - remove `--button_border_width` and `--button_text_color`
  - rename `--interactive_` variables to `--button_`
  - remove `--interactive_color_active_dark`
  - remove `--avatar_height`
  - remove `--radius_N` for variants `md`/`sm`/`xs`
  - remove `--input_shadow_` variables
  - remove `--panel_color` and `--panel_color_dark`
  - remove `.panel-outset` and `.panel-inset` - use `.panel` instead
  - remove `--panel_inset_shadow`, `--panel_outset_shadow`,
    `--panel_inset_shadow_hover` and `--panel_outset_shadow_hover`
  - remove `--panel_padding`, `--panel_padding_sm`, and `--panel_padding_xs` -- use `--p_X` instead
  - add utility classes `.centered-text`, `.padded-xs`, `.padded-sm`, and `.padded-lg`
  - add `--border_width`
  - add `--input_height_sm`
  - add styles for radio inputs
- bake the golden ratio constants in `util/maths.ts`
  ([#223](https://github.com/ryanatkn/fuz/pull/223))
- bold the `.title` elements in `label` elements
  ([#231](https://github.com/ryanatkn/fuz/pull/231))
- close dialog on mousedown instead of click
  ([#230](https://github.com/ryanatkn/fuz/pull/230))

## 0.35.2

- fix dialog close event to ignore events from elements not in the DOM
  ([#222](https://github.com/ryanatkn/fuz/pull/222))

## 0.35.1

- fix dialog click event propagation
  ([#221](https://github.com/ryanatkn/fuz/pull/221))

## 0.35.0

- **break**: upgrade to Node 18.6 and `@sveltejs/kit@1.0.0-next.382`
  ([#219](https://github.com/ryanatkn/fuz/pull/219),
  [#220](https://github.com/ryanatkn/fuz/pull/220))

## 0.34.0

- **break**: change devmode hotkey to `ctrl+Backtick` and add the `should_toggle` function as a prop
  ([#218](https://github.com/ryanatkn/fuz/pull/218))

## 0.33.0

- **break**: default `a` styles to `display: flex` and `display: inline` inside `.markup`
  ([#216](https://github.com/ryanatkn/fuz/pull/216))
- loosen the type of `Teleport` prop `to` to accept `null`
  ([#217](https://github.com/ryanatkn/fuz/pull/217))

## 0.32.0

- **break**: rename `Breadcrumb.svelte` from `LinkPath.svelte`
  ([#214](https://github.com/ryanatkn/fuz/pull/214))
- **break**: unpublish `GithubLogo.svelte` and `TwitterLogo.svelte`
  ([#213](https://github.com/ryanatkn/fuz/pull/213))
- add `"separator"` slot to `Breadcrumb.svelte`
  ([#214](https://github.com/ryanatkn/fuz/pull/214))

## 0.31.0

- **break**: unset `img` stlye `display` back to the default `inline-block`
  ([#210](https://github.com/ryanatkn/fuz/pull/210))
- **break**: remove padding from `.markup` and add `.padded-md` and `.padded-xl`
  ([#212](https://github.com/ryanatkn/fuz/pull/212))
- update focus styles to use the accent color and a solid border
  ([#209](https://github.com/ryanatkn/fuz/pull/209),
  [#211](https://github.com/ryanatkn/fuz/pull/211))

## 0.30.1

- fix golden ratio values in `util/maths.ts`
  ([#206](https://github.com/ryanatkn/fuz/pull/206))
- add `util/dom.ts` helper `swallow` for stopping events concisely
  ([#208](https://github.com/ryanatkn/fuz/pull/208))
- fix `.centered-hz` to explicitly set row direction
  ([#207](https://github.com/ryanatkn/fuz/pull/207))

## 0.30.0

- **break**: replace `--radius_xl` and `--radius_xl5` with `--radius_xl2` to 5,
  and rename `--radius_xl2` and `radius_xl3` to 2 and 3, respectively
  ([#204](https://github.com/ryanatkn/fuz/pull/204))
- add `fade-in` animation
  ([#205](https://github.com/ryanatkn/fuz/pull/205))

## 0.29.0

- **break**: change `--icon_size` CSS variables a few pixels to match common standards
  ([#202](https://github.com/ryanatkn/fuz/pull/202))
- remove fixed button font size and inherit instead
  ([#201](https://github.com/ryanatkn/fuz/pull/201))

## 0.28.1

- fix `is_editable` to return `false` for checkbox, radio, and range input types
  ([#198](https://github.com/ryanatkn/fuz/pull/198))

## 0.28.0

- **break**: remove `last` from `util/array.ts`
  ([#195](https://github.com/ryanatkn/fuz/pull/195))
- add `--icon_size` which defaults to `--icon_size_md`
  ([#195](https://github.com/ryanatkn/fuz/pull/195))

## 0.27.1

- add `unwrapError` `Result` helper
  ([#194](https://github.com/ryanatkn/fuz/pull/194))
- fix type of `OK` and `NOT_OK`
  ([#194](https://github.com/ryanatkn/fuz/pull/194))

## 0.27.0

- **break**: remove `icons` module exports from root API
  ([#192](https://github.com/ryanatkn/fuz/pull/192))
- add `OK` and `NOT_OK` to `util/result.ts`
  ([#193](https://github.com/ryanatkn/fuz/pull/193))

## 0.26.0

- **break**: remove CSS variables `--border_style_v`, `--border_style_h`,
  `--border_style_disabled`, `--button_border_style`,
  `--button_border_v_style_disabled`, `--button_border_h_style_disabled`,
  and `--input_border_style`
  ([#191](https://github.com/ryanatkn/fuz/pull/191))
- make `PendingButton.svelte` type `"button"` and disable when pending
  ([#190](https://github.com/ryanatkn/fuz/pull/190))
- improve styles of disabled buttons and inputs
  ([#190](https://github.com/ryanatkn/fuz/pull/190))

## 0.25.1

- add `toGraphemeCount` to `util/string.ts`
  ([#189](https://github.com/ryanatkn/fuz/pull/189))

## 0.25.0

- **break**: remove the `ok` `Result` helper
  ([#188](https://github.com/ryanatkn/fuz/pull/188))
- change the `unwrap` `Result` helper to make `value` optional
  ([#188](https://github.com/ryanatkn/fuz/pull/188))

## 0.24.0

- **break**: rename `--duration_N` CSS variables from `--transition_duration_N` and add `--duration_6`
  ([#186](https://github.com/ryanatkn/fuz/pull/186))
- add `--animation_duration` API to `PendingAnimation.svelte`
  ([#186](https://github.com/ryanatkn/fuz/pull/186))
- relax `is_editable` type in `util/dom.js`
  ([#187](https://github.com/ryanatkn/fuz/pull/187))

## 0.23.0

- **break**: remove all `Promise` behavior from `toObtainable` because it's too error prone
  ([#185](https://github.com/ryanatkn/fuz/pull/185))
- style `summary` elements
  ([#183](https://github.com/ryanatkn/fuz/pull/183))

## 0.22.1

- add `Dialog` `layout` option
  ([#179](https://github.com/ryanatkn/fuz/pull/179))
- add `dialog_props` to `DialogData`
  ([#179](https://github.com/ryanatkn/fuz/pull/179))
- add new module `util/result.js` and move `Result` and `unwrap` from `util/types.js` to it,
  and add the new `ok` `Result` helper
  ([#178](https://github.com/ryanatkn/fuz/pull/178))
- add optional `random` arg that defaults to `Math.random` to each function in `util/random.js`
  ([#178](https://github.com/ryanatkn/fuz/pull/178))
- add optional `"icon"` slot to `Message.svelte`
  ([#178](https://github.com/ryanatkn/fuz/pull/178))
- improve env handling for log level
  ([#180](https://github.com/ryanatkn/fuz/pull/180))
- add `index` to `PendingAnimation` slot props
  ([#181](https://github.com/ryanatkn/fuz/pull/181))

## 0.22.0

- **break**: remove `font_weight` CSS variables
  ([#175](https://github.com/ryanatkn/fuz/pull/175))
- **break**: rename `util/print.ts` `printString` from `printStr`
  ([#174](https://github.com/ryanatkn/fuz/pull/174))
- improve value formatting in `util/print.ts`
  ([#174](https://github.com/ryanatkn/fuz/pull/174))
- add `traverse` helper to `util/object.ts`
  ([#173](https://github.com/ryanatkn/fuz/pull/173))

## 0.21.0

- **break**: change `DialogDataSchema` path to absolute
  ([#172](https://github.com/ryanatkn/fuz/pull/172))

## 0.20.0

- **break**: rename schema export `DialogDataSchema` from `DialogState`
  ([#170](https://github.com/ryanatkn/fuz/pull/170))

## 0.19.0

- **break**: move `dialog/Dialog.svelte` from `Dialog.svelte`
  ([#169](https://github.com/ryanatkn/fuz/pull/169))
- add and publish `dialog/Dialogs.svelte` and `dialog/dialog.ts`
  ([#169](https://github.com/ryanatkn/fuz/pull/169))

## 0.18.0

- **break**: remove `util/terminal.js` because it evolved into
  just re-exporting `kleur` with one additional helper
  ([#167](https://github.com/ryanatkn/fuz/pull/167))
- **break**: remove `util/equal.js` and the `dequal` dependency
  ([#167](https://github.com/ryanatkn/fuz/pull/167))
- **break**: rename `util/maths.js` from `util/math.js` and `mix` to `lerp`
  ([#168](https://github.com/ryanatkn/fuz/pull/168))
- add `clamp` to `util/maths.js`
  ([#168](https://github.com/ryanatkn/fuz/pull/168))

## 0.17.0

- **break**: rename `.column-min` to `.column-sm` and `--column_width_min` to `--column_width_sm`
  and remove `min-width` of `.column`/`.column-sm`
  ([#164](https://github.com/ryanatkn/fuz/pull/164))
- **break**: remove `util/lock.js`
  ([#165](https://github.com/ryanatkn/fuz/pull/165))

## 0.16.0

- **break**: rename `DevmodeControls.svelte` from `Devmode.svelte` and remove toggle button
  ([#159](https://github.com/ryanatkn/fuz/pull/159))
- **break**: remove opinionated layout CSS on the `html` and `body` elements
  ([#155](https://github.com/ryanatkn/fuz/pull/155))
- **break**: replace `--pane_shadow` with `--shadow` and `--shadow_dark`
  ([#161](https://github.com/ryanatkn/fuz/pull/161))
- add CSS variables `--transition_duration_1` to `--transition_duration_5`
  that get disabled with `prefers-reduced-motion`
  ([#163](https://github.com/ryanatkn/fuz/pull/163))

## 0.15.2

- add and publish `HueInput.svelte`
  ([#156](https://github.com/ryanatkn/fuz/pull/156))

## 0.15.1

- remove scrollbar padding hack that caused a visual error on some browsers
  ([#153](https://github.com/ryanatkn/fuz/pull/153))

## 0.15.0

- **break**: remove most of `icons.ts`
  ([#148](https://github.com/ryanatkn/fuz/pull/148))
- export `GithubLogo.svelte` and `TwitterLogo.svelte`
  ([#150](https://github.com/ryanatkn/fuz/pull/150))
- add reusable `.pane` CSS class
  ([#152](https://github.com/ryanatkn/fuz/pull/152))

## 0.14.1

- fix `LinkPath.svelte` to account for base path and make its props optional
  ([#145](https://github.com/ryanatkn/fuz/pull/145))
- add `.pixelated` utility class to `style.css`
  ([#146](https://github.com/ryanatkn/fuz/pull/146))

## 0.14.0

- **break**: unset `overflow` global styles and remove `main` element styles
  ([#141](https://github.com/ryanatkn/fuz/pull/141))
- **break**: remove `wrap` from `util/async.ts`
  ([#139](https://github.com/ryanatkn/fuz/pull/139))
- publish `LinkPath.svelte`
  ([#143](https://github.com/ryanatkn/fuz/pull/143))
- add `--text_color` to `body` element style
  ([#142](https://github.com/ryanatkn/fuz/pull/142))
- prefer `system-ui` font family
  ([#142](https://github.com/ryanatkn/fuz/pull/142))

## 0.13.0

- **break**: replace `Markup.svelte` component with class `.markup` in `style.css`
  ([#138](https://github.com/ryanatkn/fuz/pull/138))
- add `.column-min` css class for half-width layouts
  ([#137](https://github.com/ryanatkn/fuz/pull/137))

## 0.12.0

- **break**: rename `Teleport.svelte` from `Portal.svelte`
  ([#136](https://github.com/ryanatkn/fuz/pull/136))
- **break**: update styles
  ([#136](https://github.com/ryanatkn/fuz/pull/136))
- **break**: change `PendingAnimation` property `paused` to `running`
  ([#136](https://github.com/ryanatkn/fuz/pull/136))
- add optional `separator` arg to `toToClientId`
  ([#136](https://github.com/ryanatkn/fuz/pull/136))
- graduate to pre-alpha status
  ([#136](https://github.com/ryanatkn/fuz/pull/136))

## 0.11.0

- **break**: upgrade deps
  ([#133](https://github.com/ryanatkn/fuz/pull/133))
- **break**: update styles
  ([#133](https://github.com/ryanatkn/fuz/pull/133))
- **break**: change `kleur` exports to match original signatures now that we dropped `snake_case`
  ([#133](https://github.com/ryanatkn/fuz/pull/133))
- fix `unwrap` type
  ([#135](https://github.com/ryanatkn/fuz/pull/135))

## 0.10.0

- **break**: rename `Dialog` from `Modal`
  ([#134](https://github.com/ryanatkn/fuz/pull/134))

## 0.9.0

- **break**: rename to `camelCase` from `snake_case`
  ([#131](https://github.com/ryanatkn/fuz/pull/131))
- add and publish `Dialog.svelte` and `Teleport.svelte`
  ([#127](https://github.com/ryanatkn/fuz/pull/127))
- add and publish `FeltWindowHost.svelte` and `FeltWindowGuest.svelte`
  ([#128](https://github.com/ryanatkn/fuz/pull/128))

## 0.8.1

- add and publish `PendingButton.svelte`
  ([#125](https://github.com/ryanatkn/fuz/pull/125))

## 0.8.0

- **break**: rename to `PascalCase` from `ProperSnakeCase`
  ([#120](https://github.com/ryanatkn/fuz/pull/120))

## 0.7.0

- **break**: require Node >=16.6.0
  ([#116](https://github.com/ryanatkn/fuz/pull/116))
- update styles
  ([#115](https://github.com/ryanatkn/fuz/pull/115))

## 0.6.0

- **break**: rename and add exports in `icons.ts`
  ([#108](https://github.com/ryanatkn/fuz/pull/108))
- **break**: add peer deps `svelte` and `@sveltejs/kit`
  ([#112](https://github.com/ryanatkn/fuz/pull/112))
- update `PendingAnimation.svelte` with slot content and `running` prop
  ([#108](https://github.com/ryanatkn/fuz/pull/108))
- replace `Message.svelte` prop `text` with a slot
  ([#108](https://github.com/ryanatkn/fuz/pull/108))
- publish `Message.svelte`
  ([#108](https://github.com/ryanatkn/fuz/pull/108))

## 0.5.5

- update `style.css`
  ([#102](https://github.com/ryanatkn/fuz/pull/102))

## 0.5.4

- publish `util/randomSeeded.ts`
  ([#106](https://github.com/ryanatkn/fuz/pull/106))

## 0.5.3

- add `util/randomSeeded.ts` using
  [code from Johannes Baagøe'](https://github.com/nquinlan/better-random-numbers-for-javascript-mirror)
  ([#103](https://github.com/ryanatkn/fuz/pull/103))

## 0.5.2

- update `style.css`
  ([#101](https://github.com/ryanatkn/fuz/pull/101))

## 0.5.1

- publish `util/dom.ts` and `util/regexp.ts`
  ([#99](https://github.com/ryanatkn/fuz/pull/99))
- update `style.css`
  ([#100](https://github.com/ryanatkn/fuz/pull/100))

## 0.5.0

- **break**: merge `util/uuid.ts` into `util/id.ts`
  ([#96](https://github.com/ryanatkn/fuz/pull/96))
- add `util/id.ts` and `util/counter.ts`
  ([#96](https://github.com/ryanatkn/fuz/pull/96))
- update `style.css`
  ([#95](https://github.com/ryanatkn/fuz/pull/95))
- publish `devmode.ts` and `Devmode.svelte`
  ([#98](https://github.com/ryanatkn/fuz/pull/98))

## 0.4.5

- update `style.css`
  ([#94](https://github.com/ryanatkn/fuz/pull/94))

## 0.4.4

- publish `style.css` and `Markup.svelte`
  ([#93](https://github.com/ryanatkn/fuz/pull/93))

## 0.4.3

- fix published types
  ([#92](https://github.com/ryanatkn/fuz/pull/92))

## 0.4.2

- publish component `PendingAnimation.svelte`
  ([#91](https://github.com/ryanatkn/fuz/pull/91))

## 0.4.1

- export `AsyncStatus` and `wait` from root
  ([#89](https://github.com/ryanatkn/fuz/pull/89))

## 0.4.0

- **break**: remove camelCase terminal color exports and rename `color_bg` from `bg_color`
  ([#88](https://github.com/ryanatkn/fuz/pull/88))
- **break**: rename `avocado` from `avacado` 🥑
  ([#88](https://github.com/ryanatkn/fuz/pull/88))
- add `randomBool` to `util/random.ts`
  ([#88](https://github.com/ryanatkn/fuz/pull/88))
- change `randomItem` return type to exclude `undefined`
  ([#88](https://github.com/ryanatkn/fuz/pull/88))
- upgrade Gro to 0.28.2
  ([#87](https://github.com/ryanatkn/fuz/pull/87))

## 0.3.0

- **break**: swap the names of `spawn` and `spawnProcess`
  ([#63](https://github.com/ryanatkn/fuz/pull/63))
- **break**: rename `spawnRestartableProcess` from `createRestartableProcess`
  and remove its `delay` arg
  ([#63](https://github.com/ryanatkn/fuz/pull/63))
- **break**: rename `util/timings.ts` from `util/time.ts`
  ([#63](https://github.com/ryanatkn/fuz/pull/63))
- **break**: rename `Timings.get_all` from `Timings.getAll`
  ([#63](https://github.com/ryanatkn/fuz/pull/63))
- upgrade Gro to 0.28.1
  ([#63](https://github.com/ryanatkn/fuz/pull/63))

## 0.2.2

- fix another issue with published types
  ([#86](https://github.com/ryanatkn/fuz/pull/86))

## 0.2.1

- fix published types
  ([#86](https://github.com/ryanatkn/fuz/pull/86))

## 0.2.0

- **break**: convert to `snake_case` from `camelCase`
  ([#50](https://github.com/ryanatkn/fuz/pull/50))
- **break**: rename `src/util` from `src/utils`
  ([#56](https://github.com/ryanatkn/fuz/pull/56))
- add first pass at onboarding sketch
  ([#32](https://github.com/ryanatkn/fuz/pull/32))

## 0.1.4

- update Gro and publish with its new strategy
  ([#31](https://github.com/ryanatkn/fuz/pull/31))

## 0.1.3

- move utils from `@fuzdev/gro`
  ([#30](https://github.com/ryanatkn/fuz/pull/30))

## 0.1.2

- remove remaining Svelte components from public API until the full process is ready
  ([#29](https://github.com/ryanatkn/fuz/pull/29))

## 0.1.1

- remove `Nav.svelte` from the public API
  ([#27](https://github.com/ryanatkn/fuz/pull/27))

## 0.1.0

- publish
  ([#19](https://github.com/ryanatkn/fuz/pull/19))
