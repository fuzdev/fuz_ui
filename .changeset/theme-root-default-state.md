---
'@fuzdev/fuz_ui': patch
---

fix: `ThemeRoot` without a `theme_state` keeps its selection when `themes`, `theme_fallback`, or a `load_*` prop changes, instead of loading it again and saving the theme
