---
'@fuzdev/fuz_ui': patch
---

fix: the focus returns to where it was when a `Dialog` closes by `show={false}` or an unmount, and on every `hide()` of a `Popover` whose content has it, as when a `ConfirmButton` is confirmed with the keyboard. State that a page's `focusin` or `beforetoggle` listener reads no longer becomes a dependency of what focuses or shows an element, which could reopen a `Dialog`, close a `Popover`, or move the focus
