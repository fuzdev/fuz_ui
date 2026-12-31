---
'@fuzdev/fuz_ui': minor
---

break: `ColorSchemeInput`, `ContrastInput`, and `ThemeInput` take the selected value itself as a bindable `value`, and not an object that holds it. Write `bind:value={preferences.color_scheme}` for `value={preferences}`. In `ThemeInput`, `value` replaces `selected_theme`, so write `bind:value={state.theme}` for `selected_theme={state}`, and `onselect` replaces `select`. A click now always sets `value`, so for a `select` that was `null` or returned `false`, bind a getter and a setter: `bind:value={() => theme, set_theme}`. `onselect` is called for a refused pick too, so what only an accepted one should do goes in the setter. Binding an `undefined` value throws in the browser. With a `value`, none of them needs a `ThemeRoot`
