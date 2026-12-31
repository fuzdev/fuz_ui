---
'@fuzdev/fuz_ui': patch
---

fix: an `AudioLevelProbe`'s `read` and `RemoteAudio.read_level` are 0 while the context isn't running. `RemoteAudio` handles a superseded output change that lands late, so `output_device_id` and `output_route` say where the sound went. It plays a track that replaces a removed one in the same stream. The default words for a `denied` device are also true when the site's policy refused, or when the person cancelled the output picker
