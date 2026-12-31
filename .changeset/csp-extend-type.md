---
'@fuzdev/fuz_ui': minor
---

break: the entries of `extend` in `create_csp_directives` are type-checked, where before any key and value compiled. Fix a misspelled directive or source, which did nothing or threw, and put a boolean directive in `overrides`. A valid source that `CspDirectives` leaves out, like `strict-dynamic` for `script-src-elem`, needs a cast
