---
'@fuzdev/fuz_ui': minor
---

feat: add `Popover`, `position_helpers.ts`, `PopoverButton`, and `ConfirmButton` from fuz_app, and `ContextmenuCopyEntry` and `ContextmenuToggleEntry` from zzz; `ConfirmButton`'s trigger is now a `PendingButton`, and the new texts (`confirm`, `confirm_action`, `contextmenu_copy`, `contextmenu_copy_again`, `contextmenu_enabled`) need translations where an app extends `FUZ_UI_TEXT_SET`; for zzz's migration, `ContextmenuCopyEntry`'s `preview_limit` now counts the `...` within it, and `ContextmenuToggleEntry` requires `label` or `children`; `PopoverButton` and `ConfirmButton` take no `onclick` (the popover trigger swallows its clicks), and `ConfirmButton` closes an open popover while `pending`; `PopoverButton`'s container is now `display: inline-flex` (in fuz_css's `fuz.base` layer, so a class like `display:flex` overrides it), so a `bottom`/`top` popover centers on its button; `ConfirmButton`'s default icon is sized `1em` instead of collapsing to nothing
