---
'@fuzdev/fuz_ui': minor
---

break: attributes that did nothing or did harm are type errors: `open` on `Dialog`, which kept it from being modal (use `show`), `aria-current` on `MenuLink`, which sets its own (see `selected`), and `role`, `viewBox`, `aria-label`, and `aria-hidden` on `Sparkline`, whose name is `label`
