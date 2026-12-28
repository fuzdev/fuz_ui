---
'@fuzdev/fuz_ui': minor
---

break: `docs_slugify` gives one hyphen for a symbol between spaces, so `a & b` is `a-b` and not `a--b`. The anchor of a `TomeSectionHeader` with such a `text` and no `fragment` changes, so update links to it
