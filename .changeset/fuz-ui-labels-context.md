---
'@fuzdev/fuz_ui': minor
---

add `fuz_ui_labels_context`: the text components show on their own (`CopyToClipboard`, `PasteFromClipboard`, `DialogContent`'s close, `AppShell`'s sidebar and toggle, `Docs`' menu and primary nav, `RadioMenu`'s default titles, `ColorSchemeInput`'s options, `HueInput`, `Hashlink`, the context menu's name and an entry's error title) comes from `FuzUiLabels`, English by default, so an app can set its own language at its root; every label is a function, of nothing (`close()`) or of one object of named values (`select_option({option})`), so compiled messages with matching keys and placeholders satisfy the type as they are; `AppShell`'s `sidebar_label` now defaults to the labels' `sidebar`, and `RadioMenu` keys its options by the option itself rather than by its label, so a language switch keeps each button and its focus

break: a context menu `EntryState` that failed sets `failed`, and its `error_message` is the failure's own message or `null`, no longer `'unknown error'`; `ContextmenuEntry` words it through the labels
