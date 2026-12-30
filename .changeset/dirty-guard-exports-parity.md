---
"@strata-design-system/components": patch
---

Re-export `installStrataDirtyGuard` and `strataDirtyGuardMessage` from the root runtime entrypoint (`strata-components.es.js`) so the values declared in `dist/index.d.ts` exist at runtime, and add an exports-parity test that compares the type and runtime surfaces of every `exports` entry.
