---
'@fuzdev/fuz_ui': patch
---

fix: `Svg` (and so `Icon`) names itself from a passed `aria-label` before the icon data's own `label`, so `aria-label` renames an icon as `label` does
