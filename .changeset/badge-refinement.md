---
"@strata-design-system/components": patch
---

Refine `strata-badge` into a more compact chip. Padding drops to `2px 6px`, corners soften from `radius-micro` to `radius-small`, and the neutral/hue fallback surface moves from `surface-subtle` to `surface-raised` — a lighter paper tone in both themes instead of the heavier beige. Neutral badges now get a `border-subtle` hairline instead of a transparent edge, and semantic tone borders are softened to 60% of the shared `--strata-feedback-border` mixed into the badge tint. Interactive badges gain a hover border (feedback accent / hue ink / border-strong) and the pressed state now inverts onto `--strata-feedback-strong` for semantic tones instead of always falling back to near-black.

No color semantics changed: tone badges keep resolving the centralized `--strata-feedback-*` variables shared with Alert, MessageBar and NotificationItem, and `hue` remains the taxonomy path (`--strata-tag-*` ink/tint). Public API is unchanged.
