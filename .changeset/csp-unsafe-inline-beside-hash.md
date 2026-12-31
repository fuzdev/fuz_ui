---
'@fuzdev/fuz_ui': minor
---

break: `create_csp_directives` throws for `'unsafe-inline'` beside a hash or nonce in a directive that governs inline scripts or event handlers, unless, for scripts, `'strict-dynamic'` is there too. Browsers ignore it there, and the page didn't hydrate. The defaults of `script-src-elem` and `script-src-attr` have a hash, so don't `extend` them with `'unsafe-inline'`: set the directive in `overrides` with no hash or nonce
