---
'@fuzdev/fuz_ui': minor
---

break: two defaults of the CSP changed

- `script-src-attr` allows the one event handler that Svelte's server render adds to an `<img>` or `<iframe>` with spread attributes, a `use:` action, or an `onload` or `onerror`, which logged violations. If you allowed its hash in `overrides`, remove that. To block it as before, set `'script-src-attr': ['none']` there
- `worker-src` has no `'wasm-unsafe-eval'`, which had no effect. `script-src` still allows WASM in a page or a worker
