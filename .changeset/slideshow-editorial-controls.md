---
"@strata-design-system/components": patch
---

Refine `strata-slideshow` into a premium editorial slideshow where the background image fills the viewport and all navigation controls live inside it. Navigation modes are `none`, `dots`, and `arrows-dots`. Dots are small horizontal rectangles at the top; arrows reuse `strata-icon-button` vertically centered inside the image; playback is an icon-only button on the right side of the content area. Container queries drive compact/standard/expanded composition; autoplay supports pauseOnHover/pauseOnFocus, loop, and fade/slide/none transitions. All colors now use STRATA semantic tokens (no raw colors or box-shadow), dots are clearly visible in active/inactive/hover/focus states, editorial text (eyebrow, heading, description, text) and actions (primary/secondary) are supported inside every slide, and the component renders correctly in both light and dark themes.
