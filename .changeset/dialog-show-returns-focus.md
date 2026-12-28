---
'@fuzdev/fuz_ui': patch
---

fix: `Dialog` closed by `show={false}` or an unmount returns the focus to the element that had it, unless the focus has already moved out of the dialog
