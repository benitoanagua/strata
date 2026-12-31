---
"@strata-design-system/components": minor
"@strata-design-system/core": patch
---

Add the canonical three-profile distribution model (wiki, media and extra), classify the 12 catalog Extras under individual entrypoints, and keep the root entrypoint backwards compatible. The Wiki profile no longer registers the redundant ContextSwitcher wrapper; consumers should use Select or host-owned context patterns. Also add localized upload-progress and audit metadata labels.
