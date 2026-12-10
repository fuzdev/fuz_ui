---
'@fuzdev/fuz_ui': minor
---

feat: `Popover` opens on the opposite side when its own would cut it off (past the viewport or an ancestor that clips overflow, like the last row of a scrolling table) and the other side has room (or has more room, when neither fits), and shifts its alignment to `start` or `end` when centered would push it out sideways; both decided at open, with `position_flip_to_fit` and `align_shift_to_fit` in `position_helpers.ts`

fix: `PopoverButton`'s content takes its own width up to `--distance_md` or the viewport less a margin, where it wrapped at every word, shrunk to the trigger's container (a class in `popover_attrs` overrides it)
