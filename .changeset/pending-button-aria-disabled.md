---
'@fuzdev/fuz_ui': minor
---

break: `PendingButton` is `aria-disabled` while `pending` instead of natively `disabled`, keeping focus and its accessible name and swallowing clicks; `disabled` no longer falls back to `pending`, so drop `disabled={false} aria-disabled={pending}` workarounds
