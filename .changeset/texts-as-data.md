---
'@fuzdev/fuz_ui': minor
---

break: fuz_ui's English is data, `FUZ_UI_TEXT_SET`, a fuz_util text set, and `FuzUiTexts` is derived from it (`Texts<typeof FUZ_UI_TEXT_SET>`); `FUZ_UI_TEXTS_EN` is `create_texts(FUZ_UI_TEXT_SET)`. An app adds its languages with `extend_texts(FUZ_UI_TEXT_SET, translations)` from fuz_util's `create_text_definers` (every key, `null` for none yet) instead of writing every text as its own function. `split_text` and `TextPiece` move to `@fuzdev/fuz_util/texts.ts`. A `{count}` now takes the locale's digit grouping (`1,000 modules found`). Needs `@fuzdev/fuz_util` 0.86.0 (peer `>=0.86.0`).
