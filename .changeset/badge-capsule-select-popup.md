---
"@strata-design-system/components": patch
---

Badge is now a capsule (`border-radius: 50%`) in every variant — default, semantic tones, taxonomy hues, removable, interactive/pressed, filter and disabled — instead of only the filter chip. The Select popup no longer locks its width to the trigger: it sizes to the longest option (`max-content`) with a trigger-width minimum and a viewport-safe maximum, so long option labels are never clipped.
