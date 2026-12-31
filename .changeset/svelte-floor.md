---
'@fuzdev/fuz_ui': minor
---

break: the `svelte` peer is `^5.63.0`. The components use declarations in the template, which need 5.56, and before 5.55.7 a server render could write an event handler from untrusted attributes, such as those of an `SvgData`
