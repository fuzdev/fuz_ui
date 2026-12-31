---
'@fuzdev/fuz_ui': minor
---

break: `CopyToClipboard` is `CopyButton`, and `PasteFromClipboard` is `PasteButton`

- their classes are `copy-button` and `paste-button`, and their texts keep their keys
- `PasteButton`'s `onerror` gets only a failed clipboard read, so handle an error from `onclipboardtext` there
- `CopyButton`'s `oncopy` gets only the text that was copied, also when `text` changed meanwhile, and no event
- the types of `oncopy` and `onerror` are the callbacks they are, taking a `string` and an `Error`, and not DOM event handlers too
