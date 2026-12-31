---
'@fuzdev/fuz_ui': patch
---

fix: `CopyToClipboard`'s `oncopy` gets the text that was copied, also when `text` changed meanwhile. Its type is the callback it is, taking a `string`, and no longer a DOM event handler too
