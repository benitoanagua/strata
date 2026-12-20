---
"@strata-design-system/components": patch
---

fix(sortable): correct last-item drag and drop positioning. The hidden drag item was included in drop-target candidate lists, causing it to be selected as the nearest target when dragging upward (its zero-size rect reports center at viewport 0,0), which triggered an early return and left the placeholder stuck. The drag item is now excluded from candidate targets during pointer move.
