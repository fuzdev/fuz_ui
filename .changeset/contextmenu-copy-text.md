---
'@fuzdev/fuz_ui': minor
---

break: the contextmenu's "copy text", its entry for selected text, is translatable, and is now a `ContextmenuCopyEntry`. The new `copy_entry` prop of the roots renders it, and `copy_entry={null}` drops it, where `text_entry` did both. `contextmenu_open` adds it to the params as the new `copy` variant of `ContextmenuParams`, and has a `copy_enabled` option that drops it, where `text_enabled: false` did. A root of your own passes `copy_entry` to `ContextmenuMenu`. After a copy the browser refuses, the entry's title is "Error", without the browser's message, which is logged. An app that translates `FUZ_UI_TEXT_SET` adds `contextmenu_copy_text`
