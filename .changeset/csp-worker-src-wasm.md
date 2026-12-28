---
'@fuzdev/fuz_ui': minor
---

break: the default `worker-src` in `csp_directive_value_defaults` no longer has `'wasm-unsafe-eval'`, which had no effect there. WASM in a page or a worker is still allowed by `script-src`, so only a check that compares the policy's text has to change
