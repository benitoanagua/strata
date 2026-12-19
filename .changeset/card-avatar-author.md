---
"@strata-design-system/components": patch
---

`strata-avatar` gains a `size` variant (`small` 24px, `medium` 40px default, `large` 64px) with proportional initials type, and an `initials` property that overrides the label-derived fallback. `strata-card` now renders the author through `strata-avatar` (`size="small"`, `variant="photo"`, decorative `aria-hidden`) instead of a bespoke image/bullet pair — photo when `author-profile-image` is set, initials otherwise, with automatic initials fallback if the photo fails. The invisible `strata-card__author-bullet` placeholder is removed; the byline keeps Badge + Avatar + name on one compact wrapping line, and long author names truncate with an ellipsis. Public API is unchanged for Card; Avatar only gains optional properties.
