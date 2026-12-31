---
'@fuzdev/fuz_ui': minor
---

break: remove API that nothing used, or that said a thing twice

- `contextmenu_calculate_constrained` replaces `contextmenu_calculate_constrained_x` and `_y`, with the same arguments
- a contextmenu menu's `items` is read-only: use `add_item` and `remove_item`
- drop `tomes_by_slug` from `DocsTertiaryNav`, which finds them in `tomes`
- `to_docs_path_info`: use `tome_to_pathname` and `href_is_current_page`
- `DOCS_API_PATH`, `render_value_to_string`, and the `Declaration` getters `has_examples`, `has_parameters`, `has_props`, and `has_generics`, for the length of `examples`, `parameters`, `props`, and `generic_params`
- the `Declaration` getters `return_type`, `return_type_info`, `return_predicate`, `this_type`, and `this_type_info`, for the fields of its `declaration_json`
- the `Module` getters `has_re_exports`, `has_star_exports`, `has_external_re_exports`, and `has_external_star_exports`, for the length of each list, and `Library.org_url`
- `contextmenu_submenu_context`: use `ContextmenuState.add_submenu`
- `Glyph`: render an `Icon`, or the text in a `span`
- `dialog_aligns` and the type `DocsLinkTag`
