---
'@fuzdev/fuz_ui': minor
---

break: remove API that nothing used, or that said a thing twice

- `contextmenu_calculate_constrained` replaces `contextmenu_calculate_constrained_x` and `_y`, with the same arguments
- a contextmenu menu's `items` is read-only: use `add_item` and `remove_item`
- drop `tomes_by_slug` from `DocsTertiaryNav`, which finds them in `tomes`
- `to_docs_path_info`: use `tome_to_pathname` and `href_is_current_page`
- `DOCS_API_PATH`, `render_value_to_string`, and the `Declaration` getters `has_examples`, `has_parameters`, `has_props`, and `has_generics`, for the length of `examples`, `parameters`, `props`, and `generic_params`
