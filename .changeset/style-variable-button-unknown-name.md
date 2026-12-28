---
'@fuzdev/fuz_ui': minor
---

break: `StyleVariableButton` throws as it renders for a `name` that isn't in `default_variables`, where it threw on the click. Pass only names that exist, also while a computed name changes
