---
"@strata-design-system/components": patch
---

`strata-page-layout` rebuilt on container queries with editorial rails

- Distribution now responds to the component's own width via inline-size
  container queries (`container-name: strata-page-layout`): compact stacks
  article-first, reading (>= 48rem) pairs the article with one rail and
  presents a second aside as a section after it, editorial (>= 70rem) shows
  start · article · end. Thresholds derive from the 560px reading measure and
  functional rail floors instead of the old 900/1200px viewport breakpoints,
  so the layout behaves correctly inside cards, panels and app shells.
- Rails gain differentiated surfaces (subtle tint for the start/context
  navigation, default surface for the end/context panel) with filete border
  and large radius; the article keeps the editorial measure and stays
  visually dominant. Empty asides still collapse without phantom grid gaps.
- `sticky` now engages only in the wide editorial distribution, caps rail
  height with `100vh`/`100dvh` fallback and scrolls long rail content
  internally.
