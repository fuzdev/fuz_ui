---
'@fuzdev/fuz_ui': patch
---

fix: the lists of docs links

- `DocsMenu` and `DocsPageLinks` no longer drop the list item role from their items
- `DocsMenu` keeps an integer-like category in the order the tomes name it, and accepts one named like an object method
- `DocsMenu` marks a tome on the pages below its own too, like the API tome on a module's page
- the page links stop highlighting a section that was renamed or removed while in view, and mark the current hash when it isn't ASCII
