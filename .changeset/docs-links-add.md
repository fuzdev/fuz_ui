---
'@fuzdev/fuz_ui': minor
---

break: `DocsLinks.remove` and `generate_section_id` are gone, and `DocsLinks.add` returns a function that removes the link. Write `add({id, fragment, text, depth, parent_id}, pathname)` for `add(fragment, text, pathname, tag, depth, parent_id, id)`, and `$props.id()` for the generated id
