---
"@strata-design-system/components": minor
---

Reorganize opt-in Extras and replace `strata-overlay` with `strata-tile`.

- `strata-tile` is the faithful successor of the removed `strata-overlay`:
  identical structure, styles, API and behavior under the Tile identity
  (recovered from `main`). `strata-overlay`, its types and styles are gone.
- Extras now contains exactly eight opt-in components: `Tile`,
  `ThemeToggle`, `ViewerSettings`, `Logo`, `Grille`, `Carousel`,
  `Slideshow` and `Card`. Each is importable individually via
  `@strata-design-system/components/extras/<name>`; importing Core
  registers none of them.
- `AuthCard` returns to Core and is registered by the main entrypoint.
- Light-DOM Extras (`tile`, `card`, `logo`) adopt their styles through
  constructable stylesheets, so their CSS no longer ships in the core
  stylesheet; shadow-DOM Extras keep their styles in their shadow roots.
- Type exports for the moved elements remain available from the main
  entrypoint.
