---
'@fuzdev/fuz_ui': minor
---

break: the contextmenu takes the focus while it is open. What had the focus gets a `blur` as the menu opens. If something of yours commits or closes on `blur`, have it skip one whose `relatedTarget` is in a `role="menu"`. The menu's selected item is focused, a menu opened by a key starts on its first item, and Tab closes it. Closing it or running an entry returns the focus to the element that had it, unless the focus has already moved out of the menu. When nothing had the focus, Tab after a close no longer goes on from the clicked place. A custom entry component attaches `contextmenu.focus_item(entry)` to its element to take part
