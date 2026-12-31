---
'@fuzdev/fuz_ui': patch
---

fix: an Escape that cancels an input method's composition no longer closes a `Popover`, a tooltip, or an `AppShell` overlay, nor in Safari a `Dialog` with `onbeforeclose`
