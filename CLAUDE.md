# fuz_ui

> friendly user zystem - Svelte component library and frontend helpers

fuz_ui (`@fuzdev/fuz_ui`) is a Svelte component library built on fuz_css. It provides
components and TypeScript helpers for building user-friendly websites.

For coding conventions, see Skill(fuz-stack).

## Gro commands

```bash
gro check     # typecheck, test, format check (run before committing)
gro typecheck # typecheck only (faster iteration)
gro test      # run tests with vitest
gro build     # build for production
```

## Key dependencies

- Svelte 5 - component framework
- SvelteKit - application framework
- fuz_css (@fuzdev/fuz_css) - semantic-first CSS framework and design system
- fuz_util (@fuzdev/fuz_util) - utility library
- mdz (@fuzdev/mdz) - markdown dialect (parser, renderer, preprocessor) rendered
  throughout the docs; `DocsLink` (inline code) and fuz_code's `Code` (code
  blocks) are injected into its rendering seam (optional peer)
- fuz_code (@fuzdev/fuz_code) - syntax highlighting; provides the `Code`
  injected into mdz code blocks (optional peer)
- svelte-docinfo (svelte-docinfo) - TypeScript/Svelte static analysis (dev
  dependency; types + a few runtime helpers), plus a Vite plugin exposing the
  analyzed modules via `virtual:svelte-docinfo`
- Gro (@fuzdev/gro) - build system and CLI

## Scope

fuz_ui is a **Svelte 5 UI component library**:

- UI components (dialogs, menus, forms, layout)
- Documentation system (tomes + auto-generated API docs)
- Source code analysis (TypeScript/Svelte introspection)
- Theme management integration with fuz_css

### What fuz_ui does NOT include

- CSS framework (use fuz_css)
- Pure utility functions (use fuz_util)
- Build tooling (use gro)
- State management beyond contexts
- Router or navigation (use SvelteKit)

## Architecture

### Directory structure

```
src/
├── lib/              # exportable library code
│   ├── *.svelte      # UI components (50+)
│   ├── *.ts          # TypeScript utilities
│   └── *.svelte.ts   # Svelte 5 runes and reactive utilities
├── test/             # test files (not co-located)
└── routes/           # SvelteKit routes
    └── docs/         # documentation pages
        ├── tomes.ts  # central documentation registry
        └── api/      # auto-generated API docs
```

### Core concepts

**Tome** - documentation units that define the library's structure. Each tome
(the `Tome` interface in `tome.ts`) represents a component or helper with a
`slug`, optional `title`, `category`, `Component`, and `related_tomes` /
`related_modules` / `related_declarations`. Central registry:
`src/routes/docs/tomes.ts`

**svelte-docinfo** - TypeScript/Svelte static analysis is provided by the
`svelte-docinfo` package. The analyzed modules arrive at runtime via the
Vite plugin's `virtual:svelte-docinfo` module. The specific imports fuz_ui
consumes are listed under [Library and API generation](#library-and-api-generation).

## Components

### Layout and structure

- `Card`, `Details`, `Breadcrumb`, `Teleport`

(Docs-system layout and tome components are cataloged under
[Documentation & API system](#documentation--api-system).)

### App shell and layout

The component comment is the full contract (modes, focus, CSS layers and hooks);
the traps worth knowing up front:

- `AppShell` - sidebar-and-main shell; provisions `sidebar_state_context`
  (a fresh `SidebarState` unless the `sidebar_state` prop supplies one).
  Two modes split by `SidebarState.narrow_query` (default
  `SIDEBAR_NARROW_QUERY_DEFAULT`, `'(max-width: 800px)'`): wide, the sidebar
  sits beside the content, offset through `--sidebar_offset`; narrow, it
  starts closed and opens as a modal overlay over a scrim, closed by
  navigation (`afterNavigate`), a hash change, Escape, the scrim, or
  widening. `sidebar_width` is a CSS length (default `180px` from CSS, so a
  consumer rule on `.app-shell` can set `--sidebar_width`); `--sidebar_top`
  hangs the wide sidebar below a full-width top bar, and `--sidebar_left`
  moves it in from the viewport's edge (wide only; the offset and the
  built-in toggle don't follow). The narrow rules ship as a `<style media>` in `svelte:head`, so SSR paints the right
  mode and the state classes never read the viewport; that style needs
  `style-src-elem 'unsafe-inline'` (the `csp.ts` default allows it). Rules
  sit in `@layer fuz_ui.app_shell_base` / `fuz_ui.app_shell_narrow`, except
  one unlayered `padding-left: var(--sidebar_offset)` on the content, and
  never set a property the fuz_css reset sets (route it through a custom
  property instead: whether the reset's `fuz.base` layer outranks the
  shell's depends on which sheet declares its layer first). Shells mounted
  together must share a `narrow_query`.
- `ColumnLayout` - fixed `aside` column (`aside_width`, or
  `--column_layout_aside_width`) + fluid `children`; below 64rem of its own
  width (a container query; 640px under fuz_css's 62.5% root) the aside
  stacks behind a toggle. Its container can't size from its content: a
  shrink-to-fit placement collapses it to zero width.
- `MenuLink` - `<a>` taking a resolved `href`; `selected` for the page and
  its descendants (only the page with `exact`, or forced by the `selected`
  prop), `aria-current="page"` on the page itself unless `selected={false}`.
  Matching goes through `page_helpers.ts`, so relative hrefs (`resolve` on
  the server) match in SSR. `.highlighted` stays free for orthogonal emphasis.
- `Tabs`, `Tab` - links between routes in one row that scrolls sideways, a
  plain `<nav>` and not ARIA tabs. Selection is `MenuLink`'s, through
  `page_helpers.ts`; `Tab` renders its own `<a>`, since the wrapper that holds
  the close button carries `.selected` too. `Tab`'s `onclose` leaves removing
  the tab to the caller, and `Tab` moves the focus from the close button to a
  neighbor once it's gone, unless something else has the focus; a caller that
  also navigates passes `goto` `reset: false`, or removes the tab after it.
  `Tabs` wraps its children in an element as wide as they are, which its size
  bindings measure for the fades and which holds the line under the bar, so a
  layout class on the bar doesn't reach the tabs
- `sidebar_state.svelte.ts` - `SidebarState`: `show_wide` and `show_narrow`
  are viewport-free (SSR-safe); `narrow` and `show` read the viewport and
  are for input handling and ARIA only. `enabled` comes from a getter
  option. Set the `id` option when a toggle outside the shell needs
  `aria-controls`.

Both `AppShell`'s sidebar and `ColumnLayout`'s aside are plain `<div>`s:
render the landmark (`<nav aria-label>`) inside the snippet. Both require
the SvelteKit runtime.

### Feedback and alerts

- `Alert` - alert/notification component
- `PendingAnimation` - loading animation

### Buttons

- `PendingButton` - an animation over its content while `pending`, keeping
  its size; `aria-disabled` and swallowing clicks while pending, so it keeps
  focus
- `SwapButton` - one button swapping between two forms in place (reset and
  restore): controlled by `swapped`, with `swapped_children` and
  `swapped_attrs` (spread over the rest; `class` adds) for the swapped form.
  Both forms render stacked in one grid cell, so its size holds, and it stays
  one element, so it keeps focus. The shown form is the accessible name, so
  each form names its action (for icons, a `title` per form, icons
  decorative); it's not an `aria-pressed` toggle

### Overlays and dialogs

- `Dialog`, `DialogContent` - native `<dialog>` modal and its default content surface
- `anchor_placement.ts` - `place_at_anchor(() => options)`: the placement
  beneath `Popover` and `TooltipState`. Shows its element in the top layer
  (`popover="manual"`, so nothing clips it and it paints over a modal
  `<dialog>`) and holds it `fixed` against an anchor element, measuring
  every frame while attached. It places as CSS anchor positioning does, so
  that can replace it: it takes the other side when it doesn't fit on the
  side asked for and the other has more room, slides along its side to stay in the
  viewport, and the element's own `margin` is the gap, from the anchor and from the viewport's edges (the
  margins of an axis trade places on the other side). It hangs from the
  part of the anchor in view and hides once none is, and publishes the
  room on its side as `--anchor_available_width` and
  `--anchor_available_height`, for a `max-height` on content that can
  outgrow the viewport. The browser's `[popover]` style (a border, padding,
  the canvas colors) applies to the element unless reset, and an element
  anchored inside a modal `<dialog>` must render inside it
- `popover.svelte.ts` - `Popover`: reactive `position`, `align`, and
  `disabled`, a read-only `visible` changed through `show`/`hide`/`toggle`,
  and the `trigger` and `content` attachments (attached as they are, with
  no params); the content is held against the trigger by `place_at_anchor`;
  closes on an outside click (judged in the capture phase, so one a listener
  swallows counts, and acted on after the click, so another element's
  `onclick` can `show` or `toggle` it; a press that starts inside doesn't
  count) or Escape (only the newest one in view, and never past a `:modal`
  it isn't inside, preventing the default so `AppShell`'s overlay stays
  open), and wires `aria-expanded`/`aria-controls` on the trigger and
  `role="dialog"` + `aria-labelledby` on the content. Its trigger listener swallows clicks,
  and detaching the content, or the trigger with no other in its place,
  hides it
- `PopoverButton` - a `Popover` with a button (or a `button` snippet as a
  custom trigger), its own or one passed as `popover`; it keeps
  `position`, `align`, and `disabled` on the popover at its props while
  they're set; it renders the button and, while open, the content beside it, with no
  wrapper, safe inside a `<p>` (the content renders only while open); the
  content takes its own width up to `--distance_md` or the viewport less a
  margin, and resets the `[popover]` style in fuz_css's `fuz.components`
  layer, so a class in `popover_attrs` overrides it (a margin class is the
  gap from the button)
- `ConfirmButton` - `PopoverButton` with a confirm step; the trigger is a
  `PendingButton`, so `pending` blocks opening, and it closes an open
  popover. Neither takes `onclick`: the trigger swallows its clicks. Its
  `title` is what's being confirmed, shown as a `tooltip` and not the
  browser's: the name of an icon-only trigger, a description of one with a
  `label` or `children` (whose content names it), and the confirm button's
  with "confirm" before it. An `aria-label` passed to it wins over the title.
  Without a title the confirm button uses the `label`
- `tooltip_state.svelte.ts` - `tooltip(text, options?)`, props to spread on
  any element for a tooltip of text (`<button {...tooltip('copy')}>`; a
  string, or a function to change it in place), and `TooltipState` beneath
  it, with `trigger` and `content` attachments. Shows after `delay` on
  mouse or pen hover and at once on keyboard focus (`:focus-visible`, unless
  the last input was a press or an Escape, so not on a click into a text
  field or on focus a dialog returns when Escape or a press closes it), not
  from a touch; stays while the pointer is on the trigger or the tooltip, or
  the trigger keeps the focus that shows it, which stops counting once it
  hides, with no timeout; Escape (a capture
  listener that prevents the default, so an `AppShell` overlay or `<dialog>` around it stays open,
  except inside a popover, which closes on the same key) and pressing the
  trigger hide it. One shows at a time page-wide, and the next skips its
  delay just after one hides. `tooltip` puts the text on the element as
  `aria-description`, or as `aria-label` with `label` (the form for an
  icon-only button in place of a `title`), through a getter on the props, so
  it's in the server render, follows text from a function, and gives way to
  an attribute spread after it, and mounts its surface when the pointer or
  the focus first arrives, hidden from assistive technology.
  A `TooltipState` with a `Tooltip` of your own references the content
  instead (`aria-describedby`, or `aria-labelledby` with `label`)
- `Tooltip` - a tooltip's surface, a `<span role="tooltip">` whose `margin`
  is its gap from the trigger; render one with a `TooltipState` for
  formatted content (never anything interactive), where it stays in the
  document while hidden so the ARIA reference always resolves, inside the
  trigger's modal `<dialog>` when it has one. `tooltip` mounts its own, in
  `document.body`, moving it on show into the trigger's `<dialog>` or
  popover, ahead of the last element there so that one stays `:last-child`
- `Contextmenu*` - context menu system (Root, Menu, Entry, LinkEntry, TextEntry,
  CopyEntry, ToggleEntry, Submenu, Separator, Icon); `ContextmenuMenu` is the
  open-menu surface shared by the two roots, which own gesture detection
  (its keys are taken in the capture phase, so Escape closes the menu and
  leaves a popover it opened over for the next), and
  `ContextmenuIcon` renders the shared `icon` prop (string, `SvgData`, or
  snippet). `ContextmenuCopyEntry` writes with no await before the write
  unless given `load_content`, keeping the click's user activation;
  `ContextmenuToggleEntry` flips a bindable `enabled` as a `menuitemcheckbox`
  ("{label} enabled", a checkmark while checked), over `ContextmenuEntry`'s
  `checked` prop

### Forms and inputs

- `HueInput`, `ColorSchemeInput`, `ContrastInput`, `ThemeInput` - theme controls
- `RadioMenu` - a joined-button `menuitemradio` row, the shape `ColorSchemeInput` is built on;
  keyed by the option itself, so a label that changes keeps its button

### Icons and media

- `Svg`, `Icon`, `Glyph`, `ImgOrSvg` - `Svg` scales to its container (or an
  explicit `size`); `Icon` is the text-sized one, `1em`, inline, unshrinking,
  and decorative (`aria-hidden`) unless given `label`. A `Svg` goes inside an
  `icon_button` (it fills the square; an `Icon` sits at text size in it), an
  `Icon` in text-sized places. An icon-only button takes its name from its
  `title` (the name and the browser's tooltip over the whole button, for a
  mouse only), or from `{...tooltip(name, {label: true})}` (its
  `aria-label`, shown on keyboard focus too), never both, with the icon
  decorative either way: the name is announced once (a labelled icon beside
  either is announced twice, and so is an `aria-label` beside a `title`)

### Data display

- `Sparkline` - small inline SVG line graph; shared-scale small multiples via
  `max`, geometry via `scale` (linear, sqrt, log, or a power exponent),
  per-point alpha fade via `alpha_floor` (always linear), optional `end_dot`,
  `currentColor` stroke over a light `--sparkline_bg` wash

### Clipboard

- `CopyToClipboard`, `PasteFromClipboard` - each takes a `title` shown as a
  `tooltip`, not the browser's (a default text unless given): the name of
  a `CopyToClipboard` without `children`, a description where the content
  names the button

### Navigation links

- `Hashlink` - hash anchor links
- `GithubLink`, `MdnLink` - external reference links
- `ProjectLinks` - @fuzdev ecosystem package grid; add entries in `projects.ts`
  and a matching logo in `logos.ts`

### Documentation & API system

The complete docs-component catalog. Consumers import only a handful when
adopting the docs system — the fuz-stack skill's documentation-system reference
lists that adoption subset; the full set below is fuz_ui inventory. API
components render TSDoc prose as mdz via `@fuzdev/mdz`, injecting `DocsLink`
(inline code) and fuz_code's `Code` (code blocks).

Docs layout:

- `Docs` — three-column layout on `AppShell`; sets `tomes_context` +
  `docs_links_context`; optional snippets: `primary_nav` (top bar, after the
  breadcrumb), `secondary_nav_header` / `secondary_nav_footer` (around the tome
  menu), and `footer` (replaces the default `DocsFooter`). `layout` places the
  wide menu: `'centered'` (default) against the centered page through the
  shell's `--sidebar_left`, `'flush'` at the viewport's edge; it does nothing
  nested. The tome menu is the
  shell's sidebar (an overlay at or below 800px); the page links are a sticky
  column above 1000px and sit in the sidebar at or below it, both by CSS.
  Under an outer `AppShell` it detects the outer `sidebar_state_context` and
  renders only the page and the links column — the outer sidebar must render
  a `DocsMenu` (and a `DocsPageLinks`, with `docs_links_context` set above
  both, to keep the links on narrow screens); `--docs_sticky_top` clears an
  outer header
- `DocsPrimaryNav` — top bar with the breadcrumb; `Docs` passes its menu
  button and `primary_nav` as children
- `DocsSecondaryNav` — the sidebar's `nav`: tome list grouped by category, with
  optional `header` / `footer` snippets
- `DocsTertiaryNav` — the page links and related tomes, modules, and
  declarations
- `DocsContent` — every tome on one page, under the library's summary
- `DocsFooter` — footer with the repo's logo link and an optional root link;
  `Docs` puts a `Breadcrumb` in it
- `DocsSearch` — search input for filtering modules and declarations
- `DocsMenu` — navigation menu for tomes
- `DocsLink` — docs navigation link; also mdz's injected inline-code renderer.
  Resolves a declaration name, a module path, or a declaration's field
  (`` `SidebarState.toggle` ``, `` `SidebarState.toggle()` ``)
- `DocsList` — list component for docs navigation
- `DocsPageLinks` — links section within a docs page
- `DocsMenuHeader` — header within the docs navigation menu

Tome:

- `TomeContent` — individual tome page wrapper; sets `tome_context`
- `TomeHeader` — default header rendered by `TomeContent`
- `TomeSection` — section container with depth tracking + intersection
- `TomeSectionHeader` — section heading with hashlink (auto h2/h3/h4)
- `TomeLink` — cross-reference link to another tome

API:

- `ApiIndex` — API overview with search; lists all modules and declarations
- `ApiModule` — single module's declarations with full detail
- `ApiModulesList` — module listing within the API index
- `ApiDeclarationList` — declaration listing within a module
- `DeclarationDetail` — full detail view of a single declaration: each field
  (member, prop, parameter) under its signature after the way TypeScript
  declares it (`readonly name?: Type = default`, `name(a: A): R`,
  `now: () => number` for a function-typed property), composed from the
  structured data so every type links, including svelte-docinfo's signature
  fields (`returnPredicate`, `thisType`, `pattern`, `property`, generic
  `modifiers`, and the trees for heritage, constraints and `@throws` types),
  which need svelte-docinfo 0.19.0 or later (its CSS custom property
  fields need 0.23.0). A component's CSS custom properties sort by
  `css_vocabulary_context`: documented and own names as hook rows, then
  sorted name lists of shared hooks, local, tokens, and other reads. Each
  rendered field carries a
  `Declaration.field` id (`SidebarState.toggle`,
  `SidebarState.constructor.options` for a member's parameter). Heading levels
  follow the enclosing `TomeSection`'s depth. The component comment and
  `declaration_detail.ts` hold the rules (which parameters get a row, where
  the flat signature stays)
- `DeclarationLink` — link to a declaration in API docs; `field` links one of
  its fields' anchors (`field="toggle"`), and `hash` replaces the
  declaration's own fragment outright
- `ModuleLink` — link to a module in API docs
- `TypeLink` — link to a type reference; renders the structured tree via
  `TypeJsonView` when given `type_info`, else matches the flat string, whole
  or by the declaration names found inside it (object and function types
  have no tree)
- `TypeJsonView` — structured `TypeJson` tree renderer: per-node linkification
  (`DeclarationLink` for resolvable `reference` nodes and alias-carrying
  unions/intersections), syntax-highlighted terminals whose declaration names
  link as a flat string's do (`link_type_json_terminals`), punctuation from
  svelte-docinfo's `typeJsonToTokens`

Library metadata:

- `LibrarySummary` — compact package metadata card

mdz itself (`Mdz`, `MdzRoot`, `MdzStream`, the preprocessor) lives in `@fuzdev/mdz`.

### Utilities

- `ThemeRoot` - theme provider component over the app's theme registry (`themes`);
  a stanced theme renders through an injected `resolve_theme`, and construction
  throws when the registry or fallback holds one without it
- `Redirect` - client-side redirects
- `SplitText` - renders a text around markup of a component's own (a link,
  a chip, code), a snippet per slot, over fuz_util's `split_text`

## Key library files

### Core systems

- `tome.ts` - documentation system types and utilities
- `theme_state.svelte.ts` - theme, color scheme, and contrast management
  (ThemeState class); `save_theme`/`load_theme` persist a registry theme by
  name, any other whole. `contrast` (`'default' | 'high'`) persists on its own
  and is composed over the theme where `ThemeRoot` renders, so `theme` stays
  the one picked
- `context_helpers.ts` - Svelte context utilities (`create_context()`)
- `fuz_ui_texts.ts` - `FUZ_UI_TEXT_SET` (the English, a fuz_util text set),
  `FuzUiTexts`, `FUZ_UI_TEXTS_EN`, and `fuz_ui_texts_context`: the words
  components show on their own, for an app in another language (see the
  context system below)

### Component helpers

- `projects.ts` - ecosystem project metadata behind `ProjectLinks`
  (`ProjectItem`, `project_items`)
- `stack_logos.ts` - each Fuz stack page piece's icon and name color
  (`stack_icons`, `to_stack_color_class`), for pages that list the stack
- `position_helpers.ts` - pure geometry behind `place_at_anchor`, in
  viewport coordinates: `to_anchored_edges`, `to_anchored_placement`
  (which fits through `position_flip_to_fit` and `edges_slide_to_fit`),
  `to_available_size`, and `box_intersect`
- `top_layer.ts` - for surfaces in the top layer: `to_enclosing_layer`,
  `insert_in_layer` (ahead of the layer's last element, so that one stays
  `:last-child`), and `modal_excludes`, whether Escape belongs to an open
  modal; behind `Popover`, `TooltipState`, and the contextmenu
- `sparkline.ts` - pure geometry behind `Sparkline`: polyline points, thinned
  alpha-gradient stops, end-dot position
- `contextmenu_state.svelte.ts` - context menu state management
- `dialog.ts` - dialog types and `dialog_context` (`DialogContext`, `DialogAlign`,
  `DialogCloseButtonAttrs`)
- `alert.ts` - alert utilities
- `page_helpers.ts` - `href_is_current_page()`, whether a link leads to the
  current page (behind `Card`'s `selected` and `ContextmenuLinkEntry`'s
  `aria-current`)
- `storage.ts` - localStorage utilities with optional `parse_fn` for custom
  parsing, and `get_local_storage`, `null` where there's none or it's blocked
- `csp.ts` - Content Security Policy builder utilities
- `dimensions.svelte.ts` - `Dimensions` class for width/height tracking
- `rune_helpers.svelte.ts` - `effect_with_count()` wrapper

### Library and API generation

Library metadata is built at runtime from two virtual modules. The
`svelte-docinfo` Vite plugin (`svelte-docinfo/vite.js`, wired in
`vite.config.ts`) exposes the analyzed modules through
`virtual:svelte-docinfo`, and `vite_plugin_pkg_json` exposes the curated,
publish-safe `package.json` subset through `virtual:pkg.json`. The app's
`src/routes/library.ts` combines them via `library_json_from_modules` (from
`@fuzdev/fuz_util/library_json.ts`) to construct the `LibraryJson`;
`+layout.svelte` separately uses `virtual:pkg.json` for `SiteState`.

The served `pkg_json` field set defaults to `pkg_json_keys`. To widen it, pass
a `keys` list to both `vite_plugin_pkg_json` (build-time strip) and
`library_json_from_modules` (runtime re-strip) — they must match or the runtime
re-strip drops the extras. See the `vite_plugin_pkg_json` tome for the pattern.

- `vite_plugin_pkg_json.ts` - Vite plugin serving `virtual:pkg.json` (curated
  `PkgJson` from `@fuzdev/fuz_util/pkg_json.ts`)
- `library.svelte.ts` - `Library` class wrapping library data
- `declaration.svelte.ts` - `Declaration` class for code declarations (uses
  `generateImport`, `getDisplayName` from `svelte-docinfo/declaration-helpers.js`)
- `module.svelte.ts` - `Module` class for source files (uses `ModuleJson` from
  `svelte-docinfo/types.js`)
- `TypeJsonView.svelte` - structured type renderer (uses `typeJsonToTokens`
  from `svelte-docinfo/declaration-helpers.js` to link each reference nested
  in a composite type; `TypeLink` delegates to it when given `type_info`)
- `declaration_detail.ts` - pure helpers behind `DeclarationDetail`: signature
  token streams (`to_member_signature_tokens` and siblings), which callback
  props compose (`prop_is_composable`), which parameters earn a row (`parameter_has_detail`), field fragments
  (`to_declaration_field_fragment`), and the CSS name lists'
  order (`sort_css_properties_by_name`, `css_hook_value_names`)
- `css_vocabulary.ts` - `CssVocabulary`, which sorts a component's custom
  properties into a design system's tokens and shared hooks and its own
  names (`to_css_custom_property_roles`); `css_vocabulary_context` defaults
  to fuz_css's catalogs (`default_variables`, `style_hooks`), and `null`
  falls back to svelte-docinfo's `groupCssCustomProperties`
- `type_link.ts` - `to_type_text_tokens`, the name scan behind `TypeLink`'s
  flat-string linking, `link_type_json_terminals`, which applies it to a
  tree's terminal text for `TypeJsonView`, and `type_name_is_keyword`
- `library_helpers.ts` - `url_to_root_relative`, which removes a URL's origin

The `svelte-docinfo` imports above resolve to its `source.js` (type
predicates), `types.js` (`ModuleJson`, `DeclarationJson`, `TypeJson`, and their
`*Input` variants), and `declaration-helpers.js` (`generateImport`,
`getDisplayName`, `typeJsonToTokens`); see its CLAUDE.md for the full API.

### Browser media

Framework-light pieces for a voice or video call, with no backend involved.
The stateful modules take a `*Deps` bundle (a `create_*_deps()` default over
the page's globals) and touch no browser API until called, so they construct
during SSR and unit-test in node with fakes (`src/test/media_test_helpers.ts`);
`media_errors.ts` and `to_rms` are pure. The TSDoc says what a caller needs
of how browsers differ.

- `media_devices.svelte.ts` - `MediaDevicesState`: the device list,
  mic/camera permissions (followed while anything `listen`s), and picks kept
  as preferences while a device is away; `to_device_constraint` asks `exact`,
  `ideal`, or nothing as the list allows for that kind (`labeled_for`: a mic
  grant reveals the audio devices, not the cameras). Storage is the
  consumer's (`initial_selection`, `on_select`)
- `local_media.svelte.ts` - `LocalMedia`: one mic, camera, or screen; `stop`
  stops every track (the browser's indicator goes out); a mic stays
  `starting` until a sample above digital silence arrives, while its `track`
  is sendable from arrival, and reads `silent` once nothing has been heard
  for `LOCAL_MEDIA_SILENT_AFTER`
- `audio_level.svelte.ts` - `to_rms`, level probes on a node or stream in a
  shared context, and `AudioLevelState` for speaking indicators
- `remote_audio.svelte.ts` - `RemoteAudio`: one `AudioContext` created and
  resumed inside the Join click (`unlock`), each stream through its own
  `GainNode`, a muted helper `<audio>` per stream (Chromium delivers remote
  WebRTC audio into Web Audio only while an element holds it), `needs_resume`
  after a suspension, the output device, and a context the browser closed
  replaced at the next `unlock` with its streams kept
- `audio_output.ts` - output routing: `AudioContext.setSinkId`, else an
  element route (whose `play()` relies on the page's sticky activation),
  else the default
- `media_errors.ts` - `to_media_access_error`: a thrown error's `name` to a
  reason code plus default words, including `play_refused` for an autoplay
  refusal (`MEDIA_PLAY_REFUSED_ERROR_NAME`)

### Browser and DOM

- `docs_helpers.svelte.ts` - docs navigation and linking (DocsLinks class)
- `autofocus.svelte.ts` - Svelte 5 attachment for focusing elements on mount
- `intersect.svelte.ts` - Svelte 5 attachment for IntersectionObserver
- `helpers.ts` - general utilities (`render_value_to_string`,
  `dedent_continuation_lines`)

## mdz rendering

mdz (parser, renderer, streaming, and the `svelte_preprocess_mdz` build-time
preprocessor) lives in `@fuzdev/mdz` — see its CLAUDE.md. fuz_ui consumes it to
render TSDoc prose, wiring the rendering seam so inline code links API identifiers
(`DocsLink`) and code blocks get syntax highlighting (fuz_code `Code`).

All of fuz_ui's mdz is dynamic TSDoc prose, so the injection happens at **runtime**:
`ApiModule` / `DeclarationDetail` set `mdz_code_context` / `mdz_codeblock_context`
(via `mdz_set_context_with_fallback`) before rendering `<Mdz>`. The plain
`svelte_preprocess_mdz()` in `vite.config.ts` is the standard ecosystem
preprocessor (it precompiles any static `<Mdz>` content to plain markup); fuz_ui
authors no static mdz, so it's effectively a pass-through and needs no injection
options.

## Context system

All contexts use the standardized pattern via `context_helpers.ts`:

**Core:**

- `theme_state_context` - theme state (ThemeState class)
- `library_context` - library API metadata (getter of a Library, `() => Library`);
  set with a closure over reactive state, e.g. `library_context.set(() => library)`.
  Components with a `library` prop (`ApiIndex`, `ApiModule`)
  project the prop into this context for their subtree, so link components
  (`ModuleLink`, `DeclarationLink`, `DocsLink`, `TypeLink`) resolve against the
  rendered library — aggregators rendering a foreign library don't set the
  context themselves

**Documentation:**

- `tomes_context` - available documentation (`() => Map<string, Tome>`)
- `tome_context` - current documentation page (`() => Tome`)
- `docs_links_context` - documentation navigation (DocsLinks class)

**Texts:**

- `fuz_ui_texts_context` - `() => FuzUiTexts`, English (`FUZ_UI_TEXTS_EN`)
  when unset. The English is data (`FUZ_UI_TEXT_SET`); an app in another
  language adds its languages with the `extend_texts` of fuz_util's
  `create_text_definers` (every key,
  `null` for none yet, so a new text is a type error in each translating
  app), reads them with `create_texts` in its locale, and sets them once at
  its root, so a language switch swaps every text in place. Every text is a
  function, of nothing (`close()`) or of one object of named values
  (`select_option({option})`); a destructured text stays live. The `texts`
  tome is the adoption guide, with a pseudo-locale demo. `FUZ_UI_TEXT_SET`'s
  TSDoc says how the keys are named (`docs_` for the docs, except
  `primary_nav` and `secondary_nav`, and `api_` for the API pages) and what
  stays English (the Fuz ecosystem links, `LibrarySummary`'s npm link and
  install command, code terms), and the comments on its keys say where each
  text shows. A text whose value renders as markup is split around a marker
  with fuz_util's `split_text` and rendered with `SplitText`; a `TomeSectionHeader`
  whose `text` is one of the texts passes `fragment`, so its anchor stays
  English. fuz_app's components read their own texts, with keys disjoint
  from these.

**CSS vocabulary:**

- `css_vocabulary_context` - `CssVocabulary | null`, fuz_css's when unset;
  read by `DeclarationDetail` and `DocsLink` (a `Component.--name` link
  resolves only to a hook row)

**Layout:**

- `sidebar_state_context` - `() => SidebarState`, provisioned by `AppShell`

The mdz contexts (`mdz_code_context`, `mdz_codeblock_context`, `mdz_base_context`,
`mdz_components_context`, `mdz_elements_context`) are defined in `@fuzdev/mdz`; fuz_ui
sets the code/codeblock ones to inject `DocsLink` / fuz_code `Code` (see mdz rendering
above).

**Contextmenu:**

- `contextmenu_context` - context menu state
- `contextmenu_submenu_context` - submenu state
- `contextmenu_dimensions_context` - positioning

**Other:**

- `selected_variable_context` - style variable selection
- `site_context` - light site identity (`SiteState`: icon, glyph, repo_url) for app
  chrome like `Breadcrumb` and the footer `Docs` renders; set once at the root layout. Distinct
  from `library_context`, which carries the heavy module/declaration metadata

## Documentation system

Fuz combines manual tomes with auto-generated API docs, laid out by `<Docs>`
(the three-column responsive layout from the component catalog above).

**Tomes** - manual documentation pages. Define in `tomes.ts`, create matching
`+page.svelte` wrapping content in `<TomeContent>`. Categories: "guide",
"helpers", "components". See `src/routes/docs/tomes.ts` for examples.

**API documentation** - auto-generated from TypeScript/Svelte source with full
TSDoc support (build-time extraction, runtime mdz rendering — see
[mdz rendering](#mdz-rendering)). Setup requires the `svelte-docinfo` Vite
plugin (exposing `virtual:svelte-docinfo`) and API routes; see
`src/routes/docs/api/` for example routes.

## Known limitations

- **Early alpha** - API will change
- **SvelteKit dependency** - Some components require SvelteKit
- **Contextmenu focus** - APG-compliant focus management not yet implemented
- **Color optimization** - Build-time color optimization not implemented

## Project standards

- TypeScript strict mode
- Svelte 5 with runes API
- tsv (`gro format`) with tabs, 100 char width
- Node >= 22.15
- Tests in `src/test/` (not co-located)

### Code style

- `snake_case` for files, variables, functions
- `PascalCase` for types, classes, Svelte components
- Explicit file extensions in imports
- JSDoc comments use proper sentences with periods; inline comments can be
  fragments without capitals

## Fixture tests

fuz_ui has no fixture-based tests — they moved with their code: mdz and
`svelte_preprocess_mdz` fixtures live in `@fuzdev/mdz`, and TypeScript/Svelte/TSDoc
analysis fixtures live in `svelte-docinfo`.

## Related projects

- [`fuz_css`](../fuz_css/CLAUDE.md) - CSS framework (peer dependency)
- [`fuz_util`](../fuz_util/CLAUDE.md) - utility functions (peer dependency)
- [`mdz`](../mdz/CLAUDE.md) - markdown dialect rendered throughout the docs (optional peer)
- [`fuz_code`](../fuz_code/CLAUDE.md) - syntax highlighting injected into mdz code blocks (optional peer)
- [`svelte-docinfo`](../svelte-docinfo/CLAUDE.md) - TypeScript/Svelte static analysis (dev dependency; types + a few runtime helpers)
- [`fuz_template`](../fuz_template/CLAUDE.md) - starter template using fuz_ui
- [`fuz_blog`](../fuz_blog/CLAUDE.md) - blog template using fuz_ui
