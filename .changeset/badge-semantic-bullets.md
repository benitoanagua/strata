---
"@strata-design-system/components": patch
---

`strata-badge` semantic tones (`error`, `warning`, `success`, `info`) now lead with a circular bullet drawn in the `--strata-feedback-on-solid` ink instead of a Carbon glyph — icons lost legibility and optical alignment at chip size. The bullet is an 8px `border-radius: 50%` marker (the same geometry Provenance uses for its indicators), `aria-hidden` and separated from the label by the chip gap; the text label and `role="status"` still carry the state, so nothing depends on color alone. Neutral and taxonomy (`hue`) badges are unchanged: tinted surface, subtle border, no bullet.
