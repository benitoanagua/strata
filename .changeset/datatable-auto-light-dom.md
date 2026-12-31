---
"@strata-design-system/components": patch
---

Fix `strata-data-table responsive="auto"` for server-rendered (slotted)
tables: the `@container` stacking rules only carried `:host()` selectors,
so light-DOM tables never collapsed. The container-query block now mirrors
every rule with `strata-data-table[responsive="auto"]` selectors, matching
the pattern already used by `responsive="stack"`.
