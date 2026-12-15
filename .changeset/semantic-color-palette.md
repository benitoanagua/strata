---
"@strata-design-system/tokens": patch
"@strata-design-system/components": patch
---

Expand the functional color system into a centralized semantic palette. `tokens.json` now defines a five-role family per status — foreground, `Background`, `Border`, `Accent` and `Strong` — for `error`, `warning`, `success` and the new `statusInfo`, with independently designed light and dark values; `monochromeStatus` covers every role so `strictMonochrome` keeps working. Token validators now enforce the full contrast contract (text roles ≥4.5:1 on all surfaces and their own tint, accent ≥3:1, border ≥2:1).

In components, `feedback-styles.ts` now resolves each tone (`neutral`, `info`, `success`, `warning`, `error`) to `--strata-feedback-fg/bg/border/accent/strong`, and Alert, MessageBar, Badge and NotificationItem consume those shared variables instead of per-component `color-mix` palettes. Alert gains a `neutral` tone, keeps its semantic tint in snackbar mode (previously reset to a neutral surface), and `info` is now chromatic rather than monochrome. Badge keeps taxonomy hues strictly separate from status tones. Diff rows, ReviewChecklist marks, Correction and EditorFrame filetes now use the `-background`/`-accent` roles, and Button semantic colors use `-strong` fills and `-accent` outlines. Also fixes five components referencing the never-emitted `--strata-color-border` variable.
