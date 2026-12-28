---
'@fuzdev/fuz_ui': patch
---

fix: the error of `create_csp_directives` for an empty `report-to` or `require-trusted-types-for` no longer suggests `['none']`, which neither takes
