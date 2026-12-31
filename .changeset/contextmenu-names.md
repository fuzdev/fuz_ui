---
'@fuzdev/fuz_ui': patch
---

fix: a contextmenu submenu is a `menu` named by its parent item, a click on that item opens it even when no pointer is over it, as from a screen reader, and the icons of entries stay out of their accessible names
