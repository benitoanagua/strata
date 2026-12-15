---
"@strata-design-system/components": minor
---

Rework `strata-surface` into a semantic background primitive inspired by UIkit's background roles, adapted to STRATA tokens. `variant` is now `default` (shared `surface-raised`), `muted` (shared `surface-subtle`) or `ink`; `paper` is renamed to `default`.

`ink` is now an always-dark surface: it paints `--strata-color-black` (a theme-independent primitive, so it stays dark in both themes) and manages a `data-theme="dark"` context on the host while active, so every slotted descendant — text, links, badges, alerts, inputs — automatically resolves dark-theme tokens. An explicit `data-theme` set by the consumer on the element is never overridden or removed, and a descendant can still re-scope its own theme. `outlined` remains the optional `border-subtle` hairline.
