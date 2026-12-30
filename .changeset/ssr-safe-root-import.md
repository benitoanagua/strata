---
"@strata-design-system/components": patch
---

Make every package entrypoint importable in plain Node (SSR, tooling): `src/ssr-dom.ts` installs inert DOM globals (`HTMLElement`, `customElements` no-op registry, `document`/`window` stubs) only when they are absent, so element classes evaluate without registering or rendering anything on the server. Real browsers and DOM shims are untouched.
