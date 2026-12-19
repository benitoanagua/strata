---
"@strata-design-system/components": patch
---

Fix `strata-list-item` ordered layout and narrow-container behavior.

- Ordered markers now reserve their gutter via content padding with an
  absolutely positioned ordinal, so slotted title/description lines
  (display:contents grid items) can no longer fall into the marker
  column and shatter character by character; wrapped lines keep the
  text alignment and `ol`/`li` semantics are unchanged.
- Each `strata-list-item` is now its own inline-size query container, so
  the row's gap and wrap rules answer to the width the item actually
  receives — including inside multi-column lists — instead of the list
  width. Narrow rows wrap trailing/actions to a second line with a
  readable content basis rather than crushing the text column.
