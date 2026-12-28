---
'@fuzdev/fuz_ui': patch
---

fix: a `class` with the name of a class that a component adds for a state or a prop stays when the component leaves its own off, in `AppShell`, `Card` and its `a_attrs`, `CopyToClipboard`, `Dialog`, `DialogContent`, `DocsList`, `MenuLink`, `PendingAnimation`, `PendingButton`, `StyleVariableButton`, `Svg`, and `Tabs`. With `svelte` 5.63.0 it was removed
