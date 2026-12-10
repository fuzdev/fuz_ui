---
'@fuzdev/fuz_ui': minor
---

break: `PopoverButton`'s `children` and `button`, and `ConfirmButton`'s `label` and `children` and its `popover_content` and `popover_button_attrs`/`popover_button_content`, are union types that exclude each other, where both together logged a DEV error; `Popover` takes `disabled`, which hides it and blocks `show` (`PopoverButton` sets it from its button's `disabled`); `ConfirmButton` forwards `popover`, and `popover_button_attrs.class` adds to the confirm button's classes rather than replacing them; a wrapper spreading button attributes into `ConfirmButton` or `PopoverButton` omits `popover`, the HTML attribute their `popover` prop takes the place of
