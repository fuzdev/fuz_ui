---
'@fuzdev/fuz_ui': patch
---

fix: `create_csp_directives` throws for `'unsafe-inline'` beside a hash or nonce in the directive that governs inline scripts, which kept the page from hydrating
