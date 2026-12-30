---
"@strata-design-system/components": patch
---

Add Windows High Contrast / forced-colors support: a shared `@media (forced-colors: active)` block re-declares focus outlines, text selection and ARIA state indicators (`aria-selected`, `aria-checked`, `aria-pressed`, `aria-current`, `selected`) with system color keywords (`Highlight`, `HighlightText`, `GrayText`) for both shadow-DOM components (`forcedColorsStyles` in `strataComponentStyles`) and the consumer stylesheet (`styles/global.css` via `component-base.css`). Replace physical CSS properties with logical equivalents for RTL (`margin/padding/border-inline-*`, `inset-inline-*`, `text-align: start|end`) across alerts, quotes, comments, lists, tables, slideshow, modal, back-to-top, timeline, TOC and tiles — `strata-drawer` keeps physical offsets because `position="left|right"` is an explicit physical variant — and mirror the `strata-switch` thumb travel under `:dir(rtl)`.
