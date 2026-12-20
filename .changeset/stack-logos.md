---
'@fuzdev/fuz_ui': minor
---

feat: add `stack_logos.ts`, each Fuz stack piece's icon and name color, keyed by the stack page's names

- `stack_icons` maps a piece to its logo, or a glyph for one without
- `to_stack_color_class` gives a piece's name color from `project_items`, and its own for zervo (pink), fuz_forge (red), and corpora (brown), which `ProjectLinks` doesn't list
