---
'@fuzdev/fuz_ui': minor
---

break: `TomeContent` has no `docs_path`. It and `TomeHeader` take the docs root from `docs_links_context`, as `TomeSectionHeader` does. For a root other than `/docs`, set the context above `Docs` and any `DocsMenu` outside it: `docs_links_context.set(new DocsLinks('/guide'))`, and give `Library` its `api_path`, `new Library(json, '/guide/api')`
