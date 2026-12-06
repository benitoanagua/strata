---
"@strata-design-system/tokens": minor
"@strata-design-system/core": minor
"@strata-design-system/components": minor
"@strata-design-system/prose": minor
---

Editorial refinement (see `docs/adr/0001-editorial-refinement.md`):

- Warm ink-on-paper neutrals and an enabled accent ink (links, focus, selection).
- Radius scale `0 / 2 / 4 / 8 / 12 px`, growing with physical size.
- Paper shadows (`--strata-shadow-popover|modal`) for floating layers only; resting elevation stays 0.
- Display type tier (`--strata-type-display-large|medium`) for article titles.
- Motion tokens (`--strata-ease-*`) and `prefers-reduced-motion` collapse of `--strata-motion-*`.
- `STRATA_SCALE_LAW` radii updated; new `STRATA_FLOATING_LAYERS` export.
