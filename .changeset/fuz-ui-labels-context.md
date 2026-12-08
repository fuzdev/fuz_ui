---
'@fuzdev/fuz_ui': minor
---

add `fuz_ui_labels_context`: the text components show on their own (`CopyToClipboard`, `PasteFromClipboard`, `DialogContent`'s close, `AppShell`'s sidebar and toggle, `RadioMenu`'s default titles, `ColorSchemeInput`'s options) comes from `FuzUiLabels`, English by default, so an app can set its own language at its root; `AppShell`'s `sidebar_label` now defaults to the labels' `sidebar`, and `ColorSchemeInput` keys its options by scheme rather than by label
