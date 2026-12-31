---
'@fuzdev/fuz_ui': minor
---

break: the default CSP allows the one event handler that Svelte's server render adds to an `<img>` or `<iframe>` with spread attributes, a `use:` action, or an `onload` or `onerror`, which logged violations on pages like one with a `.png` logo. `script-src-attr` is `'unsafe-hashes'` with the new `SVELTE_LOAD_HANDLER_HASH` in place of `'none'`, and every other handler stays blocked. If you allowed that hash in `overrides`, remove it. To block it as before, set `'script-src-attr': ['none']` in `overrides`. `'unsafe-inline'` beside a hash or nonce in `script-src-attr` throws
