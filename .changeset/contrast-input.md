---
'@fuzdev/fuz_ui': minor
---

break: add `ContrastInput` and `ThemeState.contrast` (`'default' | 'high'`), which `ThemeRoot` composes over the picked theme and saves as `fuz:contrast`; `save_theme`/`load_theme` no longer read or write `{name, contrast}`, so a saved one loads its theme at default contrast, and an app assigning `compose_themes(theme, contrast_modifiers.high)` to `theme_state.theme` sets `theme_state.contrast = 'high'` instead; the new texts (`contrast_default`, `contrast_high`, `select_contrast`, `contrast_is_selected`) need translations where an app extends `FUZ_UI_TEXT_SET`
