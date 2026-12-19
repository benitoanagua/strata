---
"@strata-design-system/components": patch
---

Fix `strata-list-item` collapsing to zero width in shrink-to-fit contexts.

- The host is a CSS container (`container-type: inline-size`) so its
  internal container queries answer to the row's own width; size
  containment also zeroes the intrinsic inline size, which collapsed
  the element inside flex/centered mounts (e.g. catalog previews).
- `:host` now declares `width: 100%`, matching the row contract — a
  list item always spans its container — so leading, content, trailing
  and actions keep their natural distribution at any host width.
