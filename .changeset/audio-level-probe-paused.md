---
'@fuzdev/fuz_ui': patch
---

fix: an `AudioLevelProbe`'s `read` and `RemoteAudio.read_level` are 0 while the context isn't running, not the last level before it paused
