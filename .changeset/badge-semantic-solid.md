---
"@strata-design-system/tokens": patch
"@strata-design-system/components": patch
---

Semantic status badges become solid chips while taxonomy badges stay tinted. `tokens.json` adds two roles per status — `status<Status>Solid` (the filled chip background) and `status<Status>OnSolid` (the contrast-paired ink, validator-enforced ≥ 4.5:1 in both themes) — and `feedback-styles.ts` exposes them as `--strata-feedback-solid` / `--strata-feedback-on-solid`. `strata-badge` tones `error`, `warning`, `success` and `info` now render the solid fill with the on-solid ink and a whisper of on-solid edge, clearly distinct from `hue` category chips, which keep the discrete `--strata-tag-*` tint/ink treatment. Pressed interactive badges keep their channel surface and draw the selection edge with the channel accent (on-solid ink for tones, status strong / tag ink otherwise). Alert, MessageBar and NotificationItem keep the tinted notice-surface roles — a panel is a surface, a badge is a chip.
