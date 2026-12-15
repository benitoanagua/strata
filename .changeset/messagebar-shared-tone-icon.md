---
"@strata-design-system/components": patch
---

`strata-message-bar` now pairs every semantic tone with the shared `feedbackToneIcons` glyph — the same iconography Alert, Badge and NotificationItem resolve — so severity is never carried by color alone. Colors were already unified through `feedbackToneStyles`/`--strata-feedback-*`; this closes the remaining gap where the ribbon showed tint and rail but no iconic marker. Layout, tones, live-region behavior and the public API are unchanged.
