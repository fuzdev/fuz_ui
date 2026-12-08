---
'@fuzdev/fuz_ui': minor
---

break: the labels system is renamed texts, so "label" keeps its UI meaning (a control's name, as in `aria-label`, `sidebar_label`, and `toggle_label`): `fuz_ui_labels.ts` → `fuz_ui_texts.ts`, `FuzUiLabels` → `FuzUiTexts`, `FUZ_UI_LABELS_EN` → `FUZ_UI_TEXTS_EN`, `fuz_ui_labels_context` → `fuz_ui_texts_context`, `split_label` → `split_text`, `LabelPiece` → `TextPiece`, and `SplitLabel.svelte` → `SplitText.svelte`, whose prop `label` is now `text`; the `labels` docs tome is now `texts`, at `/docs/texts`
