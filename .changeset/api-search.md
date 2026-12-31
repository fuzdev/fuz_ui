---
'@fuzdev/fuz_ui': patch
---

fix: a search on the API index lists the best matches first and not by name, and it and `Library.search_declarations` match letters that are apart only when nothing contains the query, so `url` no longer finds every name with a `u`, an `r`, and an `l` in it
