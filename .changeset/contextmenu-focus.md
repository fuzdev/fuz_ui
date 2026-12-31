---
'@fuzdev/fuz_ui': minor
---

break: the contextmenu takes the focus while it's open, so what had it gets a `blur`

- if something of yours commits or closes on `blur`, have it skip one whose `relatedTarget` is in a `role="menu"`
- a custom entry component attaches `contextmenu.focus_item(entry)` to its element, with a `tabindex` of `-1`
- closing the menu or running an entry returns the focus, unless it has already moved out of the menu
- a menu opened by a key starts on its first item, and Tab closes it
