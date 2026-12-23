---
'@fuzdev/fuz_ui': patch
---

fix: `Dialog`'s `onbeforeclose` can refuse Escape every time, where the browser used to close the dialog on a second one. With `onbeforeclose` the dialog takes the key itself, so in Chromium an Escape in a search field asks to close instead of clearing the field
