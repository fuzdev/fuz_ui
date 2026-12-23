---
'@fuzdev/fuz_ui': patch
---

fix: `intersect` reports the newest of several changes delivered together, stays off after `count` is reached or `disconnect` is called until its `count` or `options` change or it's disabled and enabled again, calls `ondisconnect` when its params turn nullish, and follows a new `root` of the same element class
