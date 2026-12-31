---
'@fuzdev/fuz_ui': minor
---

break: the contextmenu's entries take their visible text as `label`, and its "copy text" has a snippet of its own

- write `label` for `content` in `ContextmenuTextEntry`, in `{snippet: 'text', props: {...}}` params, and in the props a `text_entry` snippet gets
- in `ContextmenuCopyEntry`, write `text` for `content`, and `load_text` for `load_content`
- to render or drop the entry for selected text, use the roots' new `copy_entry` prop, `copy_entry={null}` to drop it, where `text_entry` did both. With `contextmenu_open`, use `copy_enabled: false` where `text_enabled: false` did
- a root of your own passes `copy_entry` to `ContextmenuMenu`, and `ContextmenuParams` has a `copy` variant
- "copy text" is translatable, and when the browser refuses the copy, the entry's title is "Error" and the browser's message is logged
