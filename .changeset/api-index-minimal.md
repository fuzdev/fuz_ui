---
'@fuzdev/fuz_ui': patch
---

feat: `ApiIndex` is `minimal` by default at the docs root, a trailing slash or a root other than `/docs` included, so a docs site's API page can be `<ApiIndex />`. With `minimal` it no longer sets the page's title, and links the page of its `tome` instead of always `api`
