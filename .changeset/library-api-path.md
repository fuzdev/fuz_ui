---
'@fuzdev/fuz_ui': minor
---

break: `Library` takes `api_path`, the whole route of its API docs, in place of `url_prefix`, the part after `/docs/api`. For `new Library(json, '/pkg')` write `new Library(json, '/docs/api/pkg')`: the old call still type checks, and links to `/pkg/…`. `parse_library_url_prefix` is now `parse_library_api_path`
