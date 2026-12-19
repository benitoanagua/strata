---
"@strata-design-system/components": minor
---

Enhance `strata-description-list` with layout variants and record dividers.

- New reflected `variant` property: `horizontal` (default) keeps the
  two-column grid from 720px up and stacks term above value below it;
  `vertical` stacks term above description at every width for long
  editorial values, with record spacing owned by each row wrapper.
- New reflected `divider` boolean adds hairline separators between
  records using the border-subtle token — under both cells in the
  horizontal grid (column gap collapses so the rule stays contiguous)
  and under the description elsewhere — never after the last record.
- Terms and values now wrap long unbroken strings (`overflow-wrap`)
  without horizontal overflow; stacked rows gain a small term-to-value
  offset. Empty `<dd>` keeps rendering the accessible em dash, and bare
  `<dt>`/`<dd>` children without a row `<div>` still get vertical
  rhythm.
- Catalog gains variant/divider controls, auto-generated quick-view
  stories and a curated vertical + dividers long-form example.
