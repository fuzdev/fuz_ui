---
'@fuzdev/fuz_ui': patch
---

fix: `PopoverButton` keeps the `position`, `align`, or `disabled` its `popover`'s owner sets later, where a change to another of its props used to reset it. A prop that is set wins over what the owner sets, so the popover of a disabled button can't be enabled
