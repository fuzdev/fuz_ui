---
'@fuzdev/fuz_ui': minor
---

break: `Docs` sets each page's browser title, like `Dialog - @fuzdev/fuz_ui`

- give each page outside the docs its own `<title>`, since leaving the docs doesn't bring back the one in your layout
- a `<title>` in the layout around `Docs` no longer wins, but a page's own does. For another format, set the texts `docs_tome_title` and `docs_title`
- if your tomes' pages set titles, `/docs` takes the last one: remove them
