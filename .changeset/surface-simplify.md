---
"@strata-design-system/components": minor
---

Simplify `strata-surface` into a structural container primitive. The print-treatment variants (`halftone-am`, `stochastic-fm`, `line-screen-0`, `line-screen-45`, `crosshatch`, `frosted`) are removed from the public API — they were decorative textures with no consumers, and decorative treatments do not belong on default surfaces. `variant` now accepts only `paper` (default, shared `surface-raised`) and `ink` (semantic inverse: `text-primary` surface with paper text). `ink` also sets the inverse color on the host so slotted light-DOM content inherits it — previously the section color did not cross the slot boundary and ink content could render dark-on-dark. `outlined` remains the optional `border-subtle` hairline.
