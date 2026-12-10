---
'@fuzdev/fuz_ui': patch
---

fix: `SwapButton`'s forms fill a fixed-size button like `icon_button`, so a `Svg` inside one, which scales to its container, renders instead of collapsing to nothing
