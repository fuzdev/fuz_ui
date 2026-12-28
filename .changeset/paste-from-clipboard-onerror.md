---
'@fuzdev/fuz_ui': minor
---

break: `PasteFromClipboard`'s `onerror` gets only a failed clipboard read, and an error from `onclipboardtext` surfaces instead of being passed to it or swallowed. Handle that error in `onclipboardtext`. The type of `onerror` is the callback it is, taking an `Error`, and no longer a DOM event handler too
