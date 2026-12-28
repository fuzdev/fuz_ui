---
'@fuzdev/fuz_ui': minor
---

break: the contextmenu's "copy text", its entry for selected text, is translatable, and is now a `ContextmenuCopyEntry`. A custom `text_entry` snippet no longer renders it, and `text_entry={null}` still drops it. `contextmenu_open` adds it to the params as the new `copy` variant of `ContextmenuParams`. After a copy the browser refuses, the entry's title is "Error", without the browser's message, which is logged. An app that translates `FUZ_UI_TEXT_SET` adds `contextmenu_copy_text`
