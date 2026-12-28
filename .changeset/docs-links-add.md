---
'@fuzdev/fuz_ui': minor
---

break: `DocsLinks.add` takes a link and the page's pathname, and returns a function that removes the link. Write `add({id, fragment, text, tag, depth, parent_id}, pathname)` for `add(fragment, text, pathname, tag, depth, parent_id, id)`, and call what it returns for `remove(id)`. `generate_section_id` is gone, so use `$props.id()`
