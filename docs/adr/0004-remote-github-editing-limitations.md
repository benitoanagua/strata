# ADR 0004 — Remote repository edits require execution evidence before implementation claims

- Status: accepted
- Date: 2026-12-10

## Context

GitHub's Contents and Git Data APIs can edit a branch remotely, but cannot run the checked-out repository's pnpm/Turbo, Playwright, Chromium, .NET SDK, ASP.NET sample or package-building processes. A remote commit cannot demonstrate passing gates or create local package artefacts in the developer's checkout.

## Decision

Use the connected GitHub API only for changes that can be reviewed and checked statically. Do not modify runtime contracts or gates whose correctness depends on executable validation in the local checkout when that validation cannot be performed. Never report an unexecuted gate as green.

## Consequences

- The task report separates static evidence from execution gates.
- Implementation phases that require integrated builds and visual/a11y/CSP execution remain unverified rather than being represented as complete.
- No tests are disabled, skipped, or weakened to make a remote-only implementation appear green.
