---
'@fuzdev/fuz_ui': minor
---

break: a docs root other than `/docs` works in every docs component, and comes from `docs_links_context`

- `TomeContent` has no `docs_path`. For another root, set the context above `Docs` and any `DocsMenu` outside it, `docs_links_context.set(new DocsLinks('/guide'))`, and write `new Library(json, '/guide/api')`
- `Library` takes `api_path`, the whole route of its API docs, for `url_prefix`: write `new Library(json, '/docs/api/pkg')` for `new Library(json, '/pkg')`, which still type checks and makes wrong links
- `parse_library_url_prefix` is `parse_library_api_path`
- `DOCS_PATH` is gone, since with SvelteKit's relative paths a server gave every page the first one's. Write `resolve('/docs')` for a link, and `docs_links_context.get().is_root(page.url)` for `page.url.pathname === DOCS_PATH`. An API page needs neither (`<ApiIndex />`)
