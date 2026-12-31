---
'@fuzdev/fuz_ui': minor
---

break: `RadioMenu` is `RadioGroup`, a radio group with one tab stop, whose arrow keys select at once

- write `option_label` for `label`, and name the group with a `label`, now a string, or with `aria-labelledby`, not `aria-label`
- `onselect` runs for each option the arrow keys pass, so for a choice that costs something use `aria-pressed` buttons. It no longer runs for a click on the selected option
- the options take no `title`: render what it said with `children`
- it renders a `div` and not a `menu`, with the classes `radio-group` and `radio-group-item`
- new: `disabled`, an `undefined` `value` for nothing selected, and the class `unstyled`, which drops the joined row and its color
- new: `radio_handle_keydown` in `radio_helpers.ts` gives the arrow keys to radio buttons of your own in a `role="radiogroup"`. The tab stop is yours to set
