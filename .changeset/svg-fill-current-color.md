---
'@fuzdev/fuz_ui': minor
---

break: `Svg`'s default fill is `currentColor`, was `var(--text_color, #000)`, so an icon follows its element's `color` (a selected button's icon now draws in its inverse text color); an ancestor setting only `--text_color` no longer tints an icon, so set `color` or pass `fill`
