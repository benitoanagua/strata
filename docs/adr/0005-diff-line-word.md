# ADR 0005 — Line and word granularity for versioned comparison

- Status: accepted
- Date: 2026-12-10

## Context

The historical text comparison only labels whole before/after blocks. For a versioned wiki, reviewers need to locate the exact changed lines and words without interpreting HTML.

## Decision

`strata-diff` adds `granularity="line|word|none"`. The new default is `line`; `none` reproduces the historical rendering. The comparator (`packages/components/src/utils/diff.ts`, Myers/LCS over text lines) operates exclusively on strings and is capped at 5,000 lines per side (`DIFF_MAX_LINES`); beyond that it degrades to `none` and announces a localized `diff.tooLarge` message.

## Consequences

- API changes are additive; previous properties keep working.
- The new default is more informative and is covered by a changeset.
- The renderer never interprets markup supplied by the host; untrusted content stays text.
