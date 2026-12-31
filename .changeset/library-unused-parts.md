---
'@fuzdev/fuz_ui': minor
---

break: remove what nothing used: `Module.path_import`, for which you can write `'./' + module.path`, and `typeSignature` in the type `SignatureCallable`. `Module.url_github` is always a `string`
