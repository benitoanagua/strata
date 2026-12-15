---
"@strata-design-system/components": patch
---

Anchor `strata-popover` to its trigger with collision-aware positioning

The popover panel now uses `position: fixed` driven by the trigger's viewport
rect through the new shared `positionAnchoredPanel` utility (also adopted by
Select and DateField), so it flips above the trigger, shifts horizontally and
stays inside the viewport instead of being clipped by `overflow` containers.
It repositions on scroll/resize while open. The default trigger gains
`aria-controls`, Escape and `popover-close` now restore focus to slotted
triggers as well, and hover mode no longer closes while focus is inside the
panel.
