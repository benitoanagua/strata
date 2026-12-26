---
"@strata-design-system/components": minor
---

`strata-avatar` resolves its representation automatically: the new `auto` variant (now the default) renders the photograph when `src` is set and initials derived from `label` otherwise, falling back to initials immediately when an image fails to load. `variant="initials"` forces initials and `variant="photo"` keeps the explicit photo intent with the same error fallback. Initials derivation is grapheme-aware (Unicode accents, combining marks, compound names, mononyms, repeated whitespace), uppercased, capped at two characters, overridable through the existing `initials` property, and shows `?` when nothing identifies the person. `StrataAvatarVariant` and `StrataAvatarSize` are now exported types. `strata-author-box` and `strata-comment` no longer request `variant="photo"` explicitly — the auto default covers both the photo and the initials cases — while `strata-card` keeps its explicit `variant="photo"` unchanged.
