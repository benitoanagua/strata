# @strata/testing

## Unreleased

### Patch Changes

- Harden the MediaWiki skin distribution: `dist/Strata/` build with version injection, Composer metadata, optional release zip, generated `skins.strata.fonts` JS module for Google Fonts, packaging tests, and a `mediawiki:1.43` docker-compose smoke environment verified end-to-end.
- Testing harness updates accompanying the status-semantics work: `status.test.ts` coverage for non-chromatic status cues and strict-monochrome token verification.
- Make visual tests deterministic and CI-safe: stub Google Fonts requests via `page.route`; pin `colorScheme`, `reducedMotion: "reduce"` and disabled animations; `toHaveScreenshot` uses `maxDiffPixelRatio: 0.02`; add `pnpm test:visual:update`; close axe exceptions for `tab`, `menu-item` and `list-item`.

## 2.5.1

### Patch Changes

- Updated dependencies [f4c602e]
- Updated dependencies [86d9456]
- Updated dependencies [b3695eb]
- Updated dependencies [14acb1b]
- Updated dependencies [9aca5f6]
- Updated dependencies [73ae47f]
- Updated dependencies [4a25a52]
  - @strata-design-system/tokens@3.0.0
  - @strata-design-system/components@3.0.0
  - @strata-design-system/core@3.0.0
