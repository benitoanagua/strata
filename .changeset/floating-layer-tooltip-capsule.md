---
"@strata-design-system/components": patch
---

Select chevron centering, Playground popup clipping and Tooltip redesign

- `strata-select`: the trigger now centers a lone chevron on both axes when no
  text is visible (`data-empty` + collapsed value span), and the listbox
  renders through a new shared body-level floating layer
  (`utils/floating-layer.ts`) so ancestor `overflow`, `transform` or `contain`
  boxes — including the catalog Playground panel — can no longer clip or trap
  it. ARIA IDREFs that would cross the portal boundary are mirrored as
  visually-hidden clones, keeping `aria-activedescendant` and the listbox
  accessible name intact; positioning, keyboard support, min-width and
  max-content sizing are unchanged.
- `strata-tooltip`: redesigned as a compact capsule (`border-radius: 9999px`,
  dark overlay surface, light foreground, `max-width: 16rem`,
  `pointer-events: none`) rendered in the same floating layer, with `top`,
  `bottom`, `left` and `right` placements, start/center/end alignment,
  automatic side flipping, viewport clamping, configurable show `delay`,
  hover/focus show, Escape hide and `prefers-reduced-motion` support.
- Outside-dismissal (`pointerdown` on `document`) in `strata-viewer-settings`,
  `strata-popover` and `strata-date-field` now treats events inside a floating
  layer owned by their content as "inside", so clicking a portaled select
  option no longer dismisses the containing panel mid-click.
