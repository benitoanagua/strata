---
"@strata-design-system/components": minor
---

Enhance `strata-data-table` with configurable presentation and responsive modes.

- New variant attributes (reflected, styling both the prop renderer and
  slotted SSR tables): `size` (`small`/`default`/`large` density via CSS
  variables), `striped`, `hover` (pointer devices only), `divider`
  (row separators, on by default), `vertical-align`
  (`top`/`middle`/`bottom`) and `responsive` (`scroll`/`stack`/`auto`).
- `responsive="stack"` collapses rows into labelled cards below 40rem;
  `auto` uses container queries on the table's own width and falls back
  to horizontal scrolling. Prop-rendered cells carry `data-label`
  automatically; slotted tables add it per `<td>`.
- New props: `caption` (real `<caption>`), `footer` (`<tfoot>` rows) and
  extended column JSON (`align`, `width` — sanitized `<col>` widths,
  `truncate` — ellipsis with `title` fallback, `nowrap`). Headers now
  render `scope="col"`.
- Row hover moved behind the `hover` variant and respects
  `prefers-reduced-motion`-safe transitions; striped rows and dividers
  use semantic surface/border tokens for light and dark themes.
- Prop-rendered cells remain plain text (XSS-safe); rich content
  (links, badges, actions) continues through slotted markup.
