---
"@strata-design-system/components": minor
---

Rework `strata-list` / `strata-list-item` into a compositional collection
family inspired by UIkit/Material list patterns, distinct from
`strata-description-list` (properties) — lists represent collections of
related items.

- `strata-list-item` gains named slots for four independent regions:
  `leading` (icon, avatar, thumbnail, status), `title`, `description`,
  `meta`, `trailing` (badge, date, counter, chevron) and `actions`
  (buttons, menus). Slots take precedence over the existing `title`,
  `description`, `meta` and `highlight` properties, which remain as
  fallbacks.
- Rows are now flex compositions: empty regions collapse completely (no
  phantom gaps), content takes the remaining width with natural wrapping,
  and trailing/actions keep intrinsic size inside narrow containers.
- `href` turns the content region into a real link; the `actions` region
  is laid out outside the anchor so action controls can never trigger row
  navigation. New reflected `disabled` (suppresses the link) and
  `selected` (`aria-current`, selected surface) states.
- `strata-list` gains an `ordered` property: rows show visual ordinals
  and expose `aria-posinset`/`aria-setsize` to assistive technology.
  Position is recomputed on slot changes, so dynamic inserts and reorders
  stay correct.
- Catalog gains an `ordered` control, region slot documentation and ten
  curated editorial stories (icons, avatars, badges, metadata, links,
  actions, compact+divided, ordered, long content, disabled/selected).
