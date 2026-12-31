---
'@fuzdev/fuz_ui': minor
---

break: `ColorSchemeInput`, `ContrastInput`, and `ThemeInput` are radio groups like `RadioGroup`, and take the selected value itself as a bindable `value`

- write `bind:value={preferences.color_scheme}` for `value={preferences}`
- in `ThemeInput`, write `bind:value={state.theme}` for `selected_theme={state}`, and `onselect` for `select`. For a `select` that was `null` or returned `false`, bind a getter and a setter, `bind:value={() => theme, set_theme}`: a click always sets `value`, and `onselect` is called for a refused pick too
- binding an `undefined` value throws in the browser
- remove `enable_editing`: `onedit` alone gives each theme its edit button
- write `label` for `aria-label`
- they render a `div` and not a `menu`, with the class `radio-group` for `radio-menu` in the first two, and `ThemeInput`'s rows are `div`s. The options have no `title`
- `ColorSchemeInput` and `ContrastInput` don't call `onselect` for a click on the selected option
- with a `value`, none of them needs a `ThemeRoot`, and `ThemeInput`'s `themes` can be a `ReadonlyArray`
