---
'@fuzdev/fuz_ui': minor
---

break: `CopyToClipboard` says "copied" or "copy failed" to screen readers, and `ContextmenuCopyEntry` and the contextmenu's "copy text" say "copied" when the copy worked. Every contextmenu entry says "loading" while its run is pending, and its error message after a failure. An entry's dots and warning sign are no longer in its accessible name. An app that translates `FUZ_UI_TEXT_SET` adds `copied`, `copy_failed`, and `contextmenu_loading`
