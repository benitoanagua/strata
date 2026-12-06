# STRATA Color

STRATA is monotone first: ink on paper. The neutrals share one warm hue at very
low chroma: `ink #1B1915`, `mid #3A3731`, `soft #6B665C`, `pale #9A9487` and
`divisor #CFC9BB` on paper `#FAF8F3`, mirrored for dark surfaces (page
`#15130F`, text `#EDE8DC`). One accent — the second ink, fountain-pen blue —
marks links, focus and selection.

## Monotone

The ink/paper family establishes structure, hierarchy and reading order.
Hierarchy is carried by tone, size and weight — almost never by hue.

- `--strata-color-text-primary` / `text-secondary` — body and supporting text.
- `--strata-color-surface-page|default|raised|subtle|hover|selected` — paper, card and interactive-state surfaces.
- `--strata-color-action-primary` — primary actions (ink on paper, paper on ink).
- `--strata-color-border-subtle|strong` — hairlines and emphasis borders.
- `--strata-color-focus-ring` — focus indicator (the accent ink).
- `--strata-color-accent-link|focus` — the single accent: links, focus, selection.
- `--strata-color-gray-*` — the primitive (warm) ramp for one-off surfaces.
- `--strata-shadow-popover|modal` — paper shadows for floating layers only.

## Contrast contract

Both `packages/tokens/validate.mjs` and `tooling/token-validator/check.mjs`
enforce WCAG contrast on the token pairs:

- Text (`textPrimary`, `textSecondary`) on every surface: **≥ 4.5:1**.
- Status colors on `surfaceDefault`/`surfaceRaised`: **≥ 4.5:1**.
- `focusRing` on `surfacePage`: **≥ 3:1**.
- Label text on `actionPrimary`: **≥ 4.5:1**.

`focusRing` must also reach **≥ 3:1** on the default, raised and subtle
surfaces. When the accent is enabled (the default), `accent.*.link` must reach
**≥ 4.5:1** on all surfaces and `accent.*.focus` **≥ 3:1** on the page surface.

## Functional status (minimal, optional)

Only three desaturated status colors exist, and they are never the sole signal:
an icon, underline, weight or filete must accompany them.

- `--strata-color-status-error`
- `--strata-color-status-warning`
- `--strata-color-status-success`

**Statuses are never color alone.** Alert renders a distinct Carbon icon per
tone, Badge prefixes status tones with an icon, and `strata-text-field` pairs
`error` with `aria-invalid`, a `role="alert"` message and an icon — enforced
by `packages/components/test/status.test.ts`.

### Strict monochrome

Setting `strictMonochrome: true` in `tokens.json` replaces the three status
colors with the grayscale ramp in `monochromeStatus` (still ≥ 4.5:1 on every
surface, verified by `packages/testing/src/strict-monochrome.test.ts`). The
non-color cues above are what keep statuses distinguishable in that mode.

## Accent (on by default)

A single accent — the second ink, fountain-pen blue — lives in `tokens.json`
under `accent` and ships **enabled**: `--strata-color-accent-link` and
`--strata-color-accent-focus` are emitted for links, focus and selection, and
must satisfy the contrast contract above. Setting `accent.enabled` to `false`
removes the accent tokens; components degrade to ink-on-paper. Components
never reference accent tokens directly; consumers opt in.

**If a screen stays coherent with every non-gray pixel removed, it is behaving
correctly.**
