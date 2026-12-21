---
'@fuzdev/fuz_ui': patch
---

fix: `ThemeRoot` applies the color scheme on mount

`ThemeRoot` now runs `sync_color_scheme` when it mounts, not only when the color scheme changes, so an app without the inline no-flash script in its `app.html` renders the `ThemeState`'s scheme instead of following the OS until the setting changes. Mounting still writes nothing to storage: `save_color_scheme` runs only on a change.
