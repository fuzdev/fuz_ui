---
'@fuzdev/fuz_ui': minor
---

break: `ThemeInput` takes `value` and `onselect`, as `ColorSchemeInput` and `ContrastInput` do. Write `value` for `selected_theme`, and `onselect` for `select`. A click now always sets `value.theme`, so for a `select` that was `null` or returned `false`, pass a new object, `value={{ theme }}`, and set your own state in `onselect`
