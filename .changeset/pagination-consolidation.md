---
"@strata-design-system/components": patch
---

Rework `strata-pagination` for collections with a known page count: it now extends `StrataElement` (shared i18n and base styles), adds labelled previous/next controls, renders a windowed page list with ellipsis that always keeps both extremes for collections over seven pages, clamps out-of-range `page`/`pages` values, and marks only the current page with `aria-current="page"`. `strata-cursor-pagination` now shares the common `focusRingStyles` primitive instead of duplicating the focus rule; its contract is unchanged.
