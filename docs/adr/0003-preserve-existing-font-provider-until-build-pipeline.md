# ADR 0003 — Preserve Google Fonts as the default until an offline font pipeline is executable

- Status: accepted
- Date: 2026-12-10

## Context

The current token package emits `fonts.css` as a Google Fonts `@import`. The ASP.NET adapter's build script copies that stylesheet into `strata-fonts.css` and its manifest records Google Fonts hosts. Repository guardrails prohibit committed font binaries and require Google Fonts. The requested self-hosting option requires reproducible acquisition, license/metadata validation, subset selection, packaging into both npm and NuGet artefacts, and a no-third-party network test.

## Decision

Do not change the default font provider in a remote-only change where pnpm installation, font acquisition, checksum validation, browser network interception and NuGet packing cannot be executed. Do not claim self-hosting is implemented. Retain Google Fonts as the existing default and document self-hosting as an unimplemented migration item until the build pipeline and its tests can be executed in the repository checkout.

This does not prevent a later conventional opt-in mode. Such a mode must not commit font binaries, must use OFL-compatible upstream packages, and must verify no third-party requests under self-hosted mode.

## Consequences

- The original Google Fonts-only rule remains in force in this commit.
- No font-provider contract is changed; therefore no SC row for a nonexistent behavior change is required.
- A later implementation must supersede this ADR with a new ADR and add the corresponding SC row.
