---
"@strata-design-system/components": patch
---

Refine `strata-provenance` chromatic differentiation: relation markers now carry a distinct shape per relation type (origen, contrastado, derivado, adjunto) in addition to the tag hue, and each relation renders as a compact tinted chip paired with its text label so the chain remains readable in grayscale. Preview rows tighten alignment, keep discrete separators, and avoid presenting every record as an independent block.

Fix global surface usage: `surface-hover` is no longer applied as a static background in gallery/image placeholders, element tags and the kanban priority chip (now `surface-subtle`); the kanban status note border returns to 1px. Replace the undefined `text-tertiary` token with `text-secondary` in catalog styles and the wiki scenario.
