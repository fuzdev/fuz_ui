---
'@fuzdev/fuz_ui': patch
---

fix: state that a page's `focusin` or `beforetoggle` listener reads no longer becomes a dependency of what focuses or shows an element. Changing it could reopen a `Dialog`, close a `Popover`, or move the focus back to an `autofocus` element or into an `AppShell` sidebar
