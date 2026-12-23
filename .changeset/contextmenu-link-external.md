---
'@fuzdev/fuz_ui': patch
---

fix: `ContextmenuLinkEntry` treats only a link to another origin as external, so `#x`, `?q`, `x/y`, and `mailto:` get no `external_rel` and the plain link icon
