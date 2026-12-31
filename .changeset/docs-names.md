---
'@fuzdev/fuz_ui': patch
---

fix: `DocsSearch` names its input by the placeholder alone, returns the focus to it after a clear, and announces the counts as they change. The logo link in `DocsFooter` has a tooltip in place of its `title`. `DocsSearch`, `Hashlink`, and `DocsSecondaryNav` keep their default name when `aria-label` is `undefined`
