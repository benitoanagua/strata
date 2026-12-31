---
"@strata-design-system/components": patch
---

`strata-slideshow` iteration 3: fixed the Shadow DOM styling defect that made it
impossible to style descendants of projected slot content. The slideshow now
owns the editorial rendering through a typed content API (`eyebrow`,
`heading`, `description`, `text`, `image` attributes plus a JSON `actions`
attribute) instead of styling slotted descendants, so every editorial element
is styleable from shadow CSS.

Editorial redesign: each slide shows category, title, description, optional
complementary text and primary/secondary actions as STRATA buttons; the image
fills the viewport and the content sits bottom-left with safe margins and a
controlled reading measure. A progressive bottom overlay guarantees contrast
for white text on both light and dark photographs without filtering the text,
in both STRATA themes.

Indicators: permanently visible capsule dots with real contrast, an active dot
that is wider and clearly color-differentiated, plus hover and focus-visible
feedback. All colors use STRATA semantic tokens (no raw colors, no box-shadow,
no direct Radix scales).

Catalog: eight representative demos (editorial hero, editorial with actions,
image variants with light and dark photographs, without image, light theme,
dark theme, compact/responsive, navigation variants) plus unit, lint,
typecheck, build and Playwright visual/accessibility coverage.
