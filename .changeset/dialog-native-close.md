---
'@fuzdev/fuz_ui': patch
---

fix: `Dialog` calls `onclose` when the browser closes it, as for the submit of a `<form method="dialog">`, so `show` no longer stays `true` over a closed dialog
