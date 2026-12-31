---
'@fuzdev/fuz_ui': patch
---

fix: the contextmenu's disabled links and rarer states

- a disabled `ContextmenuLinkEntry` has no `href`, so a click on it no longer navigates
- an `<a>` without an `href` no longer adds a blank link entry
- a menu that an entry's `run` reopens synchronously stays open
- `ContextmenuRootForSafariCompatibility` opens nothing after it unmounts, and a touch whose end it never heard no longer lets the next longpress select text, or opens the menu during a tap-then-longpress
