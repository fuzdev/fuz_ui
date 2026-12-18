---
'@fuzdev/fuz_ui': patch
---

fix: `csp.ts` gives `frame-src` its full fallback, `create_csp_directives` words its `['none']` error safely, and `csp_directives_of_fuzdev` is typed as an `extend` entry

- `csp_directive_specs` lists `default-src` after `child-src` in `frame-src`'s `fallback`, and `frame-src` in `default-src`'s `fallback_of`, following the CSP Level 3 fallback lists
- extending a directive whose value is `['none']` throws an error that points to `overrides` alone; it used to suggest `replace_defaults: {'x': [...]}`, which drops every other library default
- extending `['none']` onto a directive that is already `['none']` is a no-op, where it threw
- `csp_directives_of_fuzdev` is a `CspDirectiveSourcesMap`, the type `extend` takes, where it was a `Partial<CspDirectives>`
