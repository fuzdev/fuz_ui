---
'@fuzdev/fuz_ui': minor
---

break: requires `@fuzdev/fuz_css` 0.88.0, for `color_scheme_preferences`, `parse_color_scheme_preference`, `to_wire_theme`, and a `render_theme_style` that renders a `ResolvedTheme` passed alone

A saved custom theme carrying `scheme: 'dual'`, which fuz_css 0.88.0 no longer accepts, loads as the fallback theme: a theme with both color schemes has no `scheme`. Every other saved theme, color scheme, and contrast loads as before.
