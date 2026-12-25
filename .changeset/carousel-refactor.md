---
"@strata-design-system/components": patch
---

`strata-carousel` architectural refactor: layout and navigation responsibilities are now independent. Layout is driven exclusively by CSS container queries (`@container strata-carousel`) responding to actual container width, never the viewport. Navigation (previous/next, dots, scroll position, keyboard) measures the rendered layout rather than deciding card composition. Public API redesigned: `desktop`/`mobile`/`showArrows`/`counter` navigation replaced by `minItemWidth`, `maxItemWidth`, `navigation` (`none`/`arrows`/`dots`/`arrows-dots`), `disabled`, `initialIndex`. Cards use `grid-auto-columns: minmax(...)` with scroll snapping. New curated catalog stories demonstrate compact, standard and expanded compositions, narrow/wide containers, and navigation variants. Breaking changes: `strata-carousel-change` event source values updated; `visible` is now layout-derived.
