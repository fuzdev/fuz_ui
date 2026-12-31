---
'@fuzdev/fuz_ui': patch
---

fix: `create_csp_directives` accepts an empty array for `sandbox` and `trusted-types`, and its error for an empty `report-to` or `require-trusted-types-for` no longer suggests `['none']`, which neither takes
