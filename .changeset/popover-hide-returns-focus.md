---
'@fuzdev/fuz_ui': patch
---

fix: hiding a `Popover` whose content has the focus returns it to the trigger on every `hide()`, and not only on Escape. Confirming a `ConfirmButton` with the keyboard had dropped the focus
