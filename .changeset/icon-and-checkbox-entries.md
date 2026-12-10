---
'@fuzdev/fuz_ui': minor
---

feat: add `Icon` from zzz, a text-sized `Svg` (`1em`, inline, unshrinking), decorative (`aria-hidden`) unless given `label` or `aria-label`, unlike zzz's, so an icon-only button passes `label`; `ContextmenuEntry` takes `checked`, making it a `menuitemcheckbox`, and `ContextmenuToggleEntry` is one, reading "{label} enabled" (the `contextmenu_enabled` text) with a checkmark while checked; `PopoverButton`'s container is a `<span>`, safe inside a `<p>`, and `popover_container_attrs` takes span attributes; `CopyToClipboard` wraps its icon in a `<span>`, not a `<div>`
