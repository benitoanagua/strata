# STRATA agent guardrails

These rules are constraints, not suggestions.

1. Do not invent visual values when a STRATA token exists.
2. Do not add decorative borders to every component.
3. Apply the Scale Law to physical component size: radius comes from the 0–12 px scale tokens (growing with size, only where it helps affordance), borders are 0/0.5/1 px filetes, and resting elevation is 0 — use filetes and space instead of shadows. Only floating layers (popover, modal, drawer, snackbar) may use `--strata-shadow-popover|modal`.
4. Do not use semantic importance to bypass the Scale Law.
5. Selected navigation is expressed with color/typography, not a decorative border.
6. Warm neutrals (Radix Sand) establish structure and Radix Teal is the single accent for links, focus and selection; functional hues come only from the semantic status family and taxonomy tag hues, always paired with a non-color cue. Components consume semantic roles — never primitive Radix steps, literal colors or deprecated monochrome aliases.
7. The only permitted icon collection is `@iconify-json/carbon`, used as `carbon:*` through `iconify-icon`.
8. Source Serif 4 is the reading typeface, Source Sans 3 the UI typeface, Source Code Pro is reserved for tags and numeric/data contexts. Never add font files or `@fontsource` packages; fonts load from Google Fonts.
9. Prefer editorial hierarchy, whitespace and dividers before adding another container.
10. Every new component requires a catalog example and tests appropriate to its behavior.
