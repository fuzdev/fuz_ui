---
'@fuzdev/fuz_ui': patch
---

fix: `save_to_storage` removes the key when the value is `undefined`, as for `null`, and no longer stores the text `undefined`
