---
'@fuzdev/fuz_ui': patch
---

fix: a class you pass stays when the component has one of the same name for a state or a prop and leaves its own off, like `selected` on a `MenuLink` to another page. With `svelte` 5.63.0 it was removed. This is in `AppShell`, `Card` and its `a_attrs`, `CopyToClipboard`, `Dialog`, `DialogContent`, `DocsList`, `MenuLink`, `PendingAnimation`, `PendingButton`, `StyleVariableButton`, `Svg`, and `Tabs`
