---
'@fuzdev/fuz_ui': patch
---

fix: on a docs page whose URL has a trailing slash, the related links show, `TomeHeader` is an `h1`, and on the docs root the sections stay out of the page links and a tome's link is highlighted while any of it is in view. The related links are in the server's HTML too, and `TomeHeader` is an `h1` only on the tome's own page, where it was one on any page whose path ends in its slug
