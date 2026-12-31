---
'@fuzdev/fuz_ui': patch
---

fix: small fixes to inputs, links, and types

- holding `AppShell`'s `keyboard_shortcut` toggles the sidebar once
- a click at the edge of `HueInput`'s strip can't set a hue outside 0 to 359
- `HueInput`'s number field takes a fraction, which made a form invalid
- a `Card` that links to the current page has `aria-current`
- `ProjectLinks` puts its links in list items
- `ThemeRoot`, `load_theme`, `save_theme`, and `parse_saved_theme` take a readonly array of themes
