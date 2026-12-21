---
'@fuzdev/fuz_ui': minor
---

feat: add tooltips, and move `Popover` to the top layer

- `tooltip(text, options?)` in `tooltip_state.svelte.ts` is an attachment that gives any element a tooltip: shown on mouse or pen hover after a delay and on keyboard focus at once, hidden by leaving, blur, Escape, or pressing the element, and one at a time across the page. It describes its element (`aria-describedby`), or names it with `label: true` (`aria-labelledby`), the form for an icon-only button in place of a `title`, beside an `aria-label` that names it until the attachment runs
- `TooltipState` and the `Tooltip` component are the pieces beneath it, for content with formatting
- `place_at_anchor` in `anchor_placement.ts` is the shared placement: it shows an element as a `popover="manual"` and holds it `fixed` against an anchor, following it every frame
- **break**: `Popover`'s content is in the top layer, held against the trigger, so no ancestor's `overflow` clips it and it follows the trigger while open. It's a `popover="manual"`, so the browser's popover style applies to a content element of your own: reset its `border`, `padding`, `overflow`, and `color` (`PopoverButton` does for its own). It now flips and realigns against the viewport alone, on every frame where it decided once at open, slides along its side into view when no alignment fits (wide content on a narrow screen), and hides while its trigger is out of view. Content taller than the viewport needs its own `max-height` and `overflow`, since the page no longer scrolls to it
- **break**: `PopoverButton` renders no wrapper `<span>`, so its button is the direct child of its parent. `popover_container_attrs` is removed from it and from `ConfirmButton`: move its classes to the button, or drop them where they only undid the wrapper
- **break**: `Popover.container` is removed; the content positions against the trigger
- **break**: `generate_position_styles` is removed from `position_helpers.ts`, replaced by `to_anchored_edges` and `to_anchored_placement` in viewport coordinates, with `edges_slide_to_fit` and `box_intersect`
