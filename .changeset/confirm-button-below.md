---
'@fuzdev/fuz_ui': minor
---

break: `ConfirmButton` opens below its trigger by default, not to the left: it and `PopoverButton` no longer set their own `position`, `align`, or `disable_outside_click`, taking `Popover`'s (below, centered); pass `position="left"` to keep the old placement. Its icon-only trigger and its confirm button are now named by their `title` with the icon decorative, where the icon's "remove, x mark" was the name and the title only its description; a trigger without a `title` is still named by its icon
