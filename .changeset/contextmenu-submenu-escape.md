---
'@fuzdev/fuz_ui': minor
---

break: Escape and the left arrow in a contextmenu submenu close that submenu and return to its parent item. Escape closed the whole menu, and the left arrow left the submenu showing. `ContextmenuState.collapse_selected` closes the submenu too. A custom submenu component that shows its items while its `SubmenuState` is `selected` has to hide them, without unmounting them, while it isn't `expanded`
