---
'@fuzdev/fuz_ui': minor
---

break: `TomeContent` has no `docs_path`. It and `TomeHeader` take the docs root from `docs_links_context`, as `TomeSectionHeader` does. For a root other than `/docs`, set the context above `Docs`: `docs_links_context.set(new DocsLinks('/guide'))`
