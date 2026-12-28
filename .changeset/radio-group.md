---
'@fuzdev/fuz_ui': minor
---

break: `RadioMenu` is now `RadioGroup`, a radio group with one tab stop, whose arrow keys select at once. Write `option_label` for `label`, and give the group a name, with a `label` that is now a string, or with `aria-labelledby`. It no longer takes an `aria-label`: write `label` for it. The options have no `title` by default: pass `title` for one. It renders a `div` and not a `menu`, with the classes `radio-group` for `radio-menu` and `radio-group-item` for `radio-menu-item`. It also takes `disabled`, and a `class` of `unstyled` that drops the joined row and its color
