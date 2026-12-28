---
'@fuzdev/fuz_ui': minor
---

break: `ColorSchemeInput`, `ContrastInput`, and `ThemeInput` are radio groups with one tab stop, whose arrow keys select at once. They're named by the new texts `color_scheme`, `contrast`, and `theme`, or by a `label`, and no longer take an `aria-label`: write `label` for it. `ColorSchemeInput` and `ContrastInput` render a `div` and not a `menu`, with the class `radio-group` for `radio-menu`. The options have no `title`, `ThemeInput`'s are named by the theme's name alone, and `ThemeInput`'s edit buttons are named by the new text `edit_theme`
