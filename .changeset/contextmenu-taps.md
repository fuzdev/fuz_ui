---
'@fuzdev/fuz_ui': patch
---

fix: with an open contextmenu, a tap runs an entry and a tap outside closes the menu in browsers that give the mouse events of a tap the time of its release, like Chromium. After a touch opened the menu, the first tap or mouse click on it is no longer ignored
