---
'@fuzdev/fuz_ui': patch
---

feat: `DialogContext` has a `title_id`, the `id` for a dialog's visible heading, which then names the dialog: `<h2 id={dialog.title_id}>`. An `aria-label` or `aria-labelledby` on `Dialog` still names it instead. In dev, a dialog that stays open without a name logs a warning
