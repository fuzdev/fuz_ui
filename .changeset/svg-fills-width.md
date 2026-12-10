---
'@fuzdev/fuz_ui': minor
---

break: `Svg` without `size`, `width`, or `height` fills its container's width at its `viewBox`'s aspect ratio, `width: 100%` where it was `auto`, so Safari no longer collapses it to zero width as a flex item; `--font_size` still sizes it when set. An unsized `Svg` in a box that sizes to its content, like a button beside text, now grows to fill it: use `Icon` beside text, or pass `size`
