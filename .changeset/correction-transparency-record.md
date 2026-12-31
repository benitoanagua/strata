---
"@strata-design-system/components": patch
"@strata-design-system/core": patch
---

`strata-correction` evolves from a discreet notice into an editorial transparency record. The panel gains a recognizable identity — warning `StatusIndicator` mark, stronger title hierarchy, roomier radius and a full subtle border around the warning filete — while staying visually distinct from `strata-alert` (feedback tones + Carbon icons) and `strata-annotation` (border-start lifecycle note). New composition slots `previous`/`corrected` render a labelled before/after record (each side independently optional, neutral typography — never red/green), and `reference` supplies affected-content markup that overrides the `href` convenience prop, which now renders as a labelled footer link instead of wrapping the metadata. A new `date-time` attribute feeds `<time datetime>`. The wrapper is an inline-size container query container: the comparison stacks in narrow hosts and sits side by side at ≥42rem; optional regions collapse entirely when empty. Hosts render one record per correction — history, versioning and permissions stay outside the component.
