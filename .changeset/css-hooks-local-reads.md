---
'@fuzdev/fuz_ui': minor
---

feat: `DeclarationDetail` shows a component's CSS custom properties three ways, for svelte-docinfo's list of every property a component reads: the styling hooks keep their rows, a documented hook the component also sets itself carries a `local` chip, and the rest list by name, as `local` (set by the component, undocumented) or `reads` (mostly design tokens). `Declaration` gains `css_hooks`, `css_local_properties`, and `css_reads`.

**Breaking**: needs the svelte-docinfo release after 0.21.0, for `isLikelyStylingHook` and the `setLocally` and `nestedInFallback` fields. `Declaration.has_field`, and so a `Component.--name` link, matches a component's styling hooks only, not every custom property in its list. `FuzUiTexts` gains `api_css_local`, `api_css_local_note`, and `api_css_reads`, which an app that translates the texts must add.
