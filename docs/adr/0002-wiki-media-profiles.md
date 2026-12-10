# ADR 0002 — Explicit wiki and media component profiles

- Status: accepted
- Date: 2026-12-10

## Context

STRATA is consumed by editorial applications and by knowledge/wiki interfaces. Both use the same design language, but a wiki host should be able to opt into a focused component surface without removing the broader library from existing consumers.

## Decision

Keep the root entry point backwards compatible and introduce explicit `wiki` and `media` export subpaths. Every catalog item must declare one profile. Components whose primary responsibility is presentation of media collections or editorial promotion are assigned to `media`; knowledge, navigation, forms, review, provenance, prose and dashboard primitives are assigned to `wiki`.

The wiki profile is the recommended entry point for MamayaWiki. The media profile is an opt-in extension. Do not use this profile split as a proxy for authorization, persistence, content sanitization or domain ownership; those remain host responsibilities.

## Consequences

- New profile metadata and export maps must be covered by registry/export synchronization tests.
- The main entry remains available, and no existing export is removed by this decision.
- Profile-specific bundles and package subpaths must be produced and measured before claiming a size reduction.
- The package's current public version is `0.2.0-next.5`; use a Changeset for package-visible additive exports.

## Verification

Static source inspection only in this environment. Package builds, typecheck and browser tests are not claimed.
