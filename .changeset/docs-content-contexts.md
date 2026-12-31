---
'@fuzdev/fuz_ui': minor
---

break: `DocsContent` takes its tomes and library from context, so render it as `<DocsContent />` inside `Docs`. Remove its `tomes`, `library`, and `content` props, and the code that read the contexts for them
