---
'@fuzdev/fuz_ui': patch
---

fix: a `class` you pass to a component always applies. One that is an array or an object works in every component, where it became `[object Object]` or was joined with commas in many. One with the name of a class the component leaves off, like `selected` on a `MenuLink` to another page, stays, where `svelte` 5.63.0 removed it. `TomeHeader` keeps its `class`
