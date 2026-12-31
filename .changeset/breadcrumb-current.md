---
'@fuzdev/fuz_ui': minor
---

break: `Breadcrumb` is a `<nav>` named by the new `breadcrumb` text, where it was a `<div>`

- remove a `<nav>` you wrap around one, and pass `aria-label` for another name
- a selector like `div.breadcrumb` no longer matches
- it marks the current page's link with `aria-current`, selects it when the URL has a trailing slash too, and hides its separators from assistive technology
