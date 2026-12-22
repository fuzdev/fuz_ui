---
'@fuzdev/fuz_ui': patch
---

fix: declare `svelte-docinfo` as an optional peer dependency at `>=0.23.0`, so npm reports an older one at install. The API docs components have needed 0.23.0 since 0.244.0, and an app with an older one failed to build with a missing `groupCssCustomProperties` export
