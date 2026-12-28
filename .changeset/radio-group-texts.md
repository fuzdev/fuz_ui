---
'@fuzdev/fuz_ui': minor
---

break: `FUZ_UI_TEXT_SET` adds `color_scheme`, `contrast`, `theme`, and `edit_theme`, which takes a `{theme}`, and drops `select_option`, `option_is_selected`, `select_color_scheme`, `color_scheme_is_selected`, `select_contrast`, `contrast_is_selected`, and `theme_option`. An app that translates the set adds the new keys to its `extend_texts`, and deletes the old ones
