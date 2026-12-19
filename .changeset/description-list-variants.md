---
"@strata-design-system/components": minor
---

Enhance `strata-description-list` with layout orientations and record
dividers.

- New reflected `orientation` property: `horizontal` (default) switches to
  a two-column grid once the component's own container reaches 30rem
  (container queries, not the viewport) and stacks term above value
  below it; `vertical` stacks term above description at every width for
  long editorial values, with record spacing owned by each row wrapper.
- The host now fills its parent (`width: 100%`) and acts as a CSS
  container, so narrow embeds such as catalog quick-view cards get the
  stacked layout instead of a crushed two-column grid; `overflow-wrap`
  uses `break-word` so badges, links and nested components keep their
  natural width instead of shattering character by character.
- New reflected `divider` boolean adds hairline separators between
  records using the border-subtle token — under both cells in the
  horizontal grid (column gap collapses so the rule stays contiguous)
  and under the description elsewhere — never after the last record.
- Terms and values now wrap long unbroken strings (`overflow-wrap`)
  without horizontal overflow; stacked rows gain a small term-to-value
  offset. Empty `<dd>` keeps rendering the accessible em dash, and bare
  `<dt>`/`<dd>` children without a row `<div>` still get vertical
  rhythm.
- Catalog gains orientation/divider controls, wide quick-view stories
  that make the horizontal and vertical axes visually distinct, and a
  curated long-form example.
