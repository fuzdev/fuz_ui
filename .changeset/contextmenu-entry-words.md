---
'@fuzdev/fuz_ui': minor
---

break: the contextmenu entries that took their visible text as `content` take it as `label`, and the text to copy is `text`. Write `label` for `content` in `ContextmenuTextEntry`, in `{snippet: 'text', props: {...}}` params, and in the props a `text_entry` snippet gets. In `ContextmenuCopyEntry` write `text` for `content` and `load_text` for `load_content`
