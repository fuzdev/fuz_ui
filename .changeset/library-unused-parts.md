---
'@fuzdev/fuz_ui': minor
---

break: remove what nothing used: `Module.path_import`, for which you can write `'./' + module.path`, the text `api_alias_of`, which an app that translates the texts drops, and `typeSignature` in the type `SignatureCallable`. `Module.url_github` is always a `string`
