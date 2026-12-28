---
'@fuzdev/fuz_ui': patch
---

fix: `RemoteAudio` handles a superseded output change that lands late. When the latest change failed, `output_device_id` and `output_route` now say where the sound went. When the latest one worked, its device is set again
