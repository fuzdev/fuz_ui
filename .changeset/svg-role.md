---
'@fuzdev/fuz_ui': patch
---

fix: `Svg` has the role `img` when it has an accessible name, so assistive tech treats it as one image. One with `annotations`, `aria-hidden`, or a `role` of its own doesn't get it
