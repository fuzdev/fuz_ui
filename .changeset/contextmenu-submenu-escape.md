---
'@fuzdev/fuz_ui': minor
---

break: Escape and the left arrow in a contextmenu submenu close that submenu and return to its parent item, where Escape closed the whole menu. A custom submenu component hides its items, without unmounting them, while its `ContextmenuSubmenuState` isn't `expanded`
