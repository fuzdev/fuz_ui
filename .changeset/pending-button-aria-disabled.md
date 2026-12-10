---
'@fuzdev/fuz_ui': minor
---

break: `PendingButton` is `aria-disabled` while `pending` instead of natively `disabled`, keeping focus and its accessible name and swallowing clicks in the capture phase, so no listener on the button sees them, attachments passed through `rest` included; `disabled` no longer falls back to `pending`, so drop `disabled={false} aria-disabled={pending}` workarounds
