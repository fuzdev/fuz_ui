---
'@fuzdev/fuz_ui': minor
---

break: `ThemeRoot` passes nothing to its `children`. Read the state from `theme_state_context`. The theme's CSS is in the head, and `render_theme_style` in fuz_css makes it
