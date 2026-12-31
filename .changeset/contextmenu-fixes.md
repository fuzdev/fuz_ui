---
'@fuzdev/fuz_ui': patch
---

fix: the contextmenu's keys, taps, and names

- holding Enter or Space acts once
- a key no longer acts on the open menu of another root
- a tap runs an entry, and a tap outside closes the menu, in browsers like Chromium that give the mouse events of a tap the time of its release. The first tap or click after a touch opened the menu is no longer ignored
- a submenu is a `menu` named by its parent item, a click on that item opens it with no pointer over it, as from a screen reader, and icons stay out of the entries' accessible names
- a link inside an svg gets a link entry, as an HTML link does
