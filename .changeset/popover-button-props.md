---
'@fuzdev/fuz_ui': minor
---

break: `PopoverButton` and `ConfirmButton` have no `popover` prop, and the type of `ConfirmButton`'s `popover_button_attrs` refuses an `onclick`

- for a popover to show, hide, or read from outside, use the `Popover` class: `{@attach popover.trigger}` on a button of your own, and `{@attach popover.content}` on the content, inside `{#if popover.visible}`
- write `onconfirm` for the `onclick`, which took the place of the confirm
