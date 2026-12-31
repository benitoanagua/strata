---
"@strata-design-system/components": patch
---

Generate `custom-elements.json` (Custom Elements Manifest) during `pnpm build` via `@custom-elements-manifest/analyzer` with Lit support, emit it to `dist/`, and point `package.json` `customElements` at it so the manifest ships inside the published package.
