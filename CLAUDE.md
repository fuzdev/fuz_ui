# fuz_ui

> friendly user zystem - Svelte component library and frontend helpers

fuz_ui (`@fuzdev/fuz_ui`) is a Svelte component library built on fuz_css. It provides
components and TypeScript helpers for building user-friendly websites, and the
documentation system behind Fuz docs sites: tomes and generated API docs. It's
published, and an early alpha: the API will change.

Conventions and standing rules: the [fuz-stack skill](https://docs.fuz.dev/skills/fuz-stack).

```bash
gro check # typecheck, test, format check (run before committing)
```

It runs neither ESLint nor a build, which CI adds. The component tests render on
the server or in jsdom, which lays nothing out, so look at a change to placement,
scrolling, or styles in a browser.

Where to look:

- **A component**: the contract is the comment at the top of its `src/lib/*.svelte`
  file, where it has one, and the comments on its props. Many have a page of examples
  in `src/routes/docs/`. [Components](#components) says which one to use.
- **Placement of a popover, a tooltip, or anything else anchored**:
  `anchor_placement.ts`, with the geometry in `position_helpers.ts` and the
  helpers for the top layer in `top_layer.ts`.
- **Escape**: the module comments of `popover.svelte.ts` and
  `tooltip_state.svelte.ts` say which open layer takes the key, including when a
  contextmenu, an `AppShell` overlay, or a modal is open. Read both before changing how
  any of them handles it, and the keydown handler in `Dialog.svelte`: a
  `popover="manual"` layer, as fuz_ui's are, keeps a dialog under it open only by
  preventing the key's default.
- **The context menu**: `ContextmenuMenu` is the
  open-menu surface shared by the two roots, which own gesture detection.
- **How the API docs show a declaration**: the comment of `DeclarationDetail` and
  `declaration_detail.ts` hold the rules (which parameters get a row, where
  the flat signature stays). Links in type text are `type_link.ts`, and the
  grouping of CSS custom properties is `css_vocabulary.ts`.
- **The words a component shows**: [Texts](#texts).
- **A change that only shows on screen**, like a copy that worked: `announce` in
  `announce.ts` says it to screen readers.

## Scope

fuz_ui does not include:

- CSS framework (use fuz_css)
- Pure utility functions (use fuz_util)
- Build tooling (use gro)
- TypeScript and Svelte source analysis (use [svelte-docinfo](../svelte-docinfo/CLAUDE.md))
- Markdown parsing and rendering (use [mdz](../mdz/CLAUDE.md))
- State management beyond contexts
- Router (use SvelteKit)

## Components

Which to use, where the names don't settle it:

- **A page's layout**: `AppShell` for an app with a navigation sidebar, which a
  `SidebarState` configures and toggles; `ColumnLayout` for a fixed-width column beside
  the content; `Docs` for a docs site.
- **Panes the user can resize**: `Splitter` between them. You hold the size.
- **Navigation links**: `MenuLink`, which marks the current page and section. `Tabs`
  and `Tab` are links between routes in one row, a
  plain `<nav>` and not ARIA tabs.
- **Something over the page**: `tooltip` for plain text about an element,
  `TooltipState` with a `Tooltip` for formatted content (never anything interactive),
  `PopoverButton` or a `Popover` for interactive content, `Dialog` with
  `DialogContent` for a modal, whose heading takes the dialog's `title_id`. A touch
  shows no tooltip, so what a touch user needs goes on the page.
- **A button**: `ConfirmButton` to confirm first, `PendingButton` while its action
  runs, `SwapButton` for two forms in place, like reset and restore, and not for an
  `aria-pressed` toggle, which needs no component.
- **A choice between a few visible options**: `RadioGroup`, or `aria-pressed` buttons when a
  selection costs something, since its arrow keys select at once.
- **A graphic**: `Svg` or `Icon`, see [Icons](#icons).
- **A context menu**: `ContextmenuRoot`, or `ContextmenuRootForSafariCompatibility`
  where it has to open on iOS Safari.
- **`localStorage`**: `storage.ts`, since reading the global throws where the browser
  blocks storage.

The rest of this section is the traps worth knowing up front.

### App shell and layout

- `AppShell`'s narrow rules ship as a `<style media>` in `svelte:head`, so SSR paints
  the right mode and the state classes never read the viewport. A CSP must allow that
  style in `style-src-elem`, by its hash or with `'unsafe-inline'`, which the default in
  `csp.ts` has. The shell's `@layer` rules never set a property the fuz_css reset sets
  (route it through a custom property instead). Shells mounted together must share a
  `narrow_query`.
- `SidebarState`: `show_wide` and `show_narrow`
  are viewport-free (SSR-safe); `narrow` and `show` read the viewport and
  are for input handling and ARIA only.
- Both `AppShell`'s sidebar and `ColumnLayout`'s aside are plain `<div>`s:
  render the landmark (`<nav aria-label>`) inside the snippet. Both require
  the SvelteKit runtime.
- `MenuLink` and `Tab` match the current page through `page_helpers.ts`, so relative
  hrefs (`resolve` on the server) match in SSR. They mark it with `.selected`.
  `.highlighted` is for something else, as in `DocsPageLinks`, which puts it on the
  sections in view.
- `Tab` renders its own `<a>` and not a `MenuLink`, since the wrapper that holds
  the close button carries `.selected` too.

### Overlays

- `Popover`'s `trigger` swallows its element's clicks, so an `onclick` of the element's
  own never runs. Neither `PopoverButton` nor `ConfirmButton` takes one.

### Icons

`Svg` scales to its container (or an explicit `size`); `Icon` is the text-sized one,
`1em`, inline, unshrinking, and decorative (`aria-hidden`) unless given `label`. A `Svg`
goes inside an `icon_button` (it fills the square; an `Icon` sits at text size in it), an
`Icon` in text-sized places.

A drawing's text goes in its data, as `annotations`, which `Svg` draws over the paths. Text
in an svg doesn't wrap, so an annotation gives each of its lines.

Name an icon-only button with its `title`, which shows the browser's tooltip to a mouse
only, or with `{...tooltip(name, {label: true})}`, which writes its `aria-label` and
shows on keyboard focus too. Never use both, nor any `aria-label` beside a `title`, or
the name is announced twice. Beside a `title`, hide a `Svg` with `aria-hidden="true"`, or
the label in its data names the button instead. An `aria-label` overrides that label.

### Browser media

Framework-light pieces for a voice or video call, with no backend involved.
The stateful modules take a `*Deps` bundle (a `create_*_deps()` default over
the page's globals) and touch no browser API until called, so they construct
during SSR and unit-test in node with fakes (`src/test/media_test_helpers.ts`);
`media_errors.ts` and `to_rms` are pure. Where browsers differ in a way that a caller
has to handle, the TSDoc says so.

## Texts

The words a component shows on its own are keys of `FUZ_UI_TEXT_SET` in
`fuz_ui_texts.ts`, read through `fuz_ui_texts_context`, and never written in the
component, except for what the set's comment lists as staying English. That comment
also says how the keys are named. The `texts` tome is the adoption guide.

- A text whose value renders as markup, such as a link, keeps its placeholder. Pass the
  text's function, uncalled, to `SplitText` with the placeholder names as `slots`.
- A `TomeSectionHeader` whose `text` is one of the texts passes `fragment`, so its anchor
  stays English.
- fuz_app's components have a text set of their own, and no key is in both. Before you
  add a key here, check that fuz_app's `FUZ_APP_TEXT_SET` doesn't have it.

## Documentation system

**Tomes** - documentation pages written by hand. A tome is a page at
`src/routes/docs/<slug>/+page.svelte`, with its content in `<TomeContent>`, and an entry
with that slug in `src/routes/docs/tomes.ts`, which imports the page. Its category is
"guide", "helpers", or "components".

**API documentation** - auto-generated from TypeScript/Svelte source with full
TSDoc support (build-time extraction, runtime mdz rendering — see
[mdz rendering](#mdz-rendering)).

**Projects** - `ProjectLinks` lists the @fuzdev ecosystem's projects. Add an entry in
`projects.ts` and a logo in `logos.ts`, and show the logo on the `logos` tome's page,
which lists them by hand. A piece of the Fuz stack page also has an icon in
`stack_logos.ts`, and a color there when `projects.ts` doesn't list it.

### Library and API generation

Library metadata is built at runtime from two virtual modules. The
`svelte-docinfo` Vite plugin (`svelte-docinfo/vite.js`, wired in
`vite.config.ts`) exposes the analyzed modules through
`virtual:svelte-docinfo`, and `vite_plugin_pkg_json` exposes the curated,
publish-safe `package.json` subset through `virtual:pkg.json`. The app's
`src/routes/library.ts` combines them via `library_json_from_modules` (from
`@fuzdev/fuz_util/library_json.ts`) to construct the `LibraryJson`;
`+layout.svelte` separately uses `virtual:pkg.json` for `SiteState`. To serve more
`package.json` fields, see the comment of `vite_plugin_pkg_json.ts`.

`svelte-docinfo`, `@fuzdev/mdz`, and `@fuzdev/fuz_code` are optional peers. In
`src/lib`, only the modules behind the library metadata and the API docs import them.

### mdz rendering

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

## Known limitations

- **SvelteKit dependency** - Some components require SvelteKit
