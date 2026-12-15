---
"@strata-design-system/components": patch
---

Fix `strata-breadcrumb` presentation and data handling: the `items`-property fallback `<ol>` now receives the same flat flex layout as the SSR slotted path (previously it rendered with default decimal markers), whitespace-only labels are filtered during item normalization, and unsafe href schemes continue to be stripped. `strata-page-header` now hides its breadcrumb/meta/actions wrappers while the corresponding slots are empty, removing phantom spacing, and composes `strata-breadcrumb` through its slot without duplicating separators.
