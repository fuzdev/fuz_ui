---
'@fuzdev/fuz_ui': minor
---

break: `Docs` sets each page's browser title, like `Dialog - @fuzdev/fuz_ui` on a tome's page and `docs - @fuzdev/fuz_ui` on the docs root. A page's own `<title>` still wins, but one in the layout around `Docs` no longer does. To keep your own format, set the texts `docs_tome_title` and `docs_title`, or give the pages a `<title>`. `/docs` still takes the title of the last tome whose page has its own, so remove those to get `docs - …` there. Give each page outside the docs a `<title>`, because leaving the docs doesn't bring back the one in your layout. An app that translates `FUZ_UI_TEXT_SET` adds `docs_tome_title` and `docs_title`
