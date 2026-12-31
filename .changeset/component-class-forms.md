---
'@fuzdev/fuz_ui': patch
---

fix: a `class` that is an array or an object works in `Alert`, its `button_attrs` and `div_attrs`, `Breadcrumb`, `ColumnLayout`, `DeclarationLink`, `DocsContent`, `DocsFooter`, `DocsMenu`, `DocsMenuHeader`, `DocsPageLinks`, `DocsTertiaryNav`, `EcosystemLinksPanel`, `GithubLink`, `Glyph`, `Hashlink`, `HueInput`, `LibrarySummary`, `MdnLink`, `ModuleLink`, `PasteFromClipboard`, `Spiders`, `ThemeInput`, `TomeContent`, and `TomeLink`, where an object became `[object Object]` and an array was joined with commas
