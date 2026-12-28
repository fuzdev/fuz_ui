---
'@fuzdev/fuz_ui': patch
---

fix: `PasteFromClipboard`'s `onerror` is typed as the callback it is, taking an `Error`, and no longer as a DOM event handler too
