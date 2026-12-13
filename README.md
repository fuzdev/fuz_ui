# fuz_ui

[<img src="static/logo.svg" alt="a friendly red spider facing you" align="right" width="192" height="192">](https://ui.fuz.dev/)

> friendly user zystem 🧶 [fuz.dev](https://ui.fuz.dev/)

fuz_ui is a Svelte component library with frontend helpers for making zippy
websites. It's built on [fuz_css](https://css.fuz.dev/)
and provides a documentation system built on
[svelte-docinfo](https://svelte-docinfo.fuz.dev/).
fuz_ui emphasizes capability and efficiency and tries to be simple for those goals,
while following idiomatic Svelte patterns.

This library has no AI features by design, for that see [zzz](https://github.com/fuzdev/zzz).

fuz_ui is part of the [Fuz stack](https://www.fuz.dev/stack)
([intro post](https://www.fuz.dev/blog/1-fuz-is-a-free-software-stack-for-human-agency), [@fuzdev](https://github.com/fuzdev)).

To learn more see [the docs](https://ui.fuz.dev/docs) and [contributing](CONTRIBUTING.md).
Feel free to take the ideas and code for your own purposes.

The Svelte components and helpers:

- builds on [fuz_css](https://github.com/fuzdev/fuz_css)
- plain CSS and minimal abstraction
- near-zero dependencies except for Svelte, SvelteKit, fuz_css,
  and my utility library [`@fuzdev/fuz_util`](https://github.com/fuzdev/fuz_util)
  (not all components require SvelteKit but some do import its modules, needs more consideration)
- not a fully-featured enterprise-ready set of components,
  it's being developed for the needs of specific projects, though eventually it will fill out
- should be easy to copy/paste into your projects when you need full control like
  [shadcn-svelte](https://github.com/huntabyte/shadcn-svelte),
  I'll look into smoothing this pattern out in the future

## Usage

> ⚠️ Expect breaking changes. If you want to help stabilize the API,
> please see [contributing](CONTRIBUTING.md) and thank you.

```bash
npm i -D @fuzdev/fuz_ui
```

Fuz uses [fuz_css](https://github.com/fuzdev/fuz_css), a semantic-first CSS
framework and design system. Import modules at their full paths:

```ts
// fuz_css has one main plain CSS stylesheet:
import '@fuzdev/fuz_css/style.css';

// and import a fuz_css theme:
import '@fuzdev/fuz_css/theme.css'; // or bring your own

// the fuz_css Vite plugin exposes the generated utility classes as a virtual module:
import 'virtual:fuz.css';

// then import Fuz Svelte components:
import ThemeRoot from '@fuzdev/fuz_ui/ThemeRoot.svelte';

// and Fuz TypeScript modules:
import { type Theme, theme_state_context } from '@fuzdev/fuz_ui/theme_state.svelte.ts';
```

See [the library](https://ui.fuz.dev/docs) for more.

## Contributing

[fuz.dev/contributing](https://www.fuz.dev/contributing)

## Develop

```bash
npm i # node >=20.10

# development
npm run dev

# production
npm run build
npm start
```

Fuz uses [Gro](https://github.com/fuzdev/gro),
my CLI and toolkit that I use to run tasks in all of my projects.
If you're not allergic it's handy to install globally.

## License 🐦

[0BSD](LICENSE)
