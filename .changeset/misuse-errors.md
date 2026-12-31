---
'@fuzdev/fuz_ui': patch
---

fix: a component used outside the one it needs, or without a context it needs, throws an error that says what's missing. In dev, `TomeSection` without a `TomeSectionHeader` logs that it's missing from the page links, and which sections inside it are too
