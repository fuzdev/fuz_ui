---
'@fuzdev/fuz_ui': minor
---

feat: `DeclarationDetail` sorts a component's CSS custom properties by a design system's vocabulary

- `css_vocabulary_context` (new `css_vocabulary.ts`) holds a `CssVocabulary` that classifies a name as a `token` or a `shared_hook`, defaulting to fuz_css's `default_variables` and `style_hooks`; `create_css_vocabulary` builds one for another design system, and `null` keeps svelte-docinfo's inference from the reads
- the section lists shared hooks and tokens apart from the component's own names, which get hook rows even when read bare; every list sorts by name and skips a nested read a hook row's fallback already shows
- every undocumented hook row is marked `inferred`, not only beside documented ones, and a hook an `@property` rule registers is marked `registered`
- new texts `api_css_shared_hooks`, `api_css_tokens`, `api_css_registered`, and `api_css_registered_note`; `api_css_inferred_note` has new wording and only the `inferred` and `cssprop_tag` slots

break: `Declaration`'s `css_hooks`, `css_local_properties`, and `css_reads` become the method `to_css_custom_property_roles(vocabulary)`, and `has_field` takes the vocabulary as its second argument

deps: svelte-docinfo 0.23.0 for the API docs; an undocumented property counts as a hook by its `@property` registration, not its `syntax`, and never when registered `inherits: false`
