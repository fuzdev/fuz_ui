---
'@fuzdev/fuz_ui': patch
---

feat: `ContextmenuTextEntry` and `ContextmenuSubmenu` take `disabled`, as the other entries do, and so do the `text` and `link` params. The arrow keys still reach a disabled submenu, which doesn't open. A custom one passes a getter to `ContextmenuState.add_submenu`
