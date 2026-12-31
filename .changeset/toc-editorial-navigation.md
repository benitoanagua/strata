---
"@strata-design-system/components": patch
---

TableOfContents editorial navigation refinement. Fixes a shared-stylesheet collision where the base `nav ol` flex/mono rule collapsed the rail variant and laid the list out as a wrapped row; the list is now a true vertical index and the rail a tick minimap whose marks indent with heading depth. Adds hierarchical numbering that skips consumer-provided figures, `aria-controls` on collapsible toggles, an optional `progress` hairline (real `progressbar`, same scroll pass), nested-scroll-container spy via capture-phase scroll listening, container-query compaction, and a shadow-enforced 280px/56px measure that survives outer `max-width:100%` host overrides.
