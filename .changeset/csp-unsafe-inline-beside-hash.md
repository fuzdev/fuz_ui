---
'@fuzdev/fuz_ui': minor
---

break: `create_csp_directives` throws for `'unsafe-inline'` beside a hash or nonce in the directive that governs inline scripts, unless `'strict-dynamic'` is there too. Browsers ignore `'unsafe-inline'` there, and SvelteKit then left out the hash or nonce of its own script, so the page didn't hydrate. The default `script-src-elem` has a hash, so don't `extend` it with `'unsafe-inline'`: remove that, or set the directive in `overrides` with no hash or nonce
