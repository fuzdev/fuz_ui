---
'@fuzdev/fuz_ui': patch
---

fix: `SidebarState.toggle` does nothing while disabled, so a sidebar that was closed is still closed when it's enabled again
