---
'@fuzdev/fuz_ui': minor
---

break: `Alert` is always a `<div role="alert">`, and has no button form. For `onclick`, which is now a type error, render a `<button>` in the alert's content. `disabled` and `button_attrs` are gone, and for `div_attrs` pass the attributes themselves
