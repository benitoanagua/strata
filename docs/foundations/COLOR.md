# STRATA Color

STRATA color is built on **Radix Colors** primitives resolved at build time.
Sand provides the warm neutral ramp (surfaces, borders, text), Teal is the
single accent, and Red/Amber/Green/Blue carry functional status. STRATA defines
the semantic roles; components consume only those roles — never primitive Radix
steps, never literal colors.

> Radix provides the palette. STRATA defines the language. Components express
> the system.

Color works in three layers:

- **Primitives** — the twelve-step Radix scales (`sand`, `sandDark`, `teal`,
  `tealDark`, `red`, `redDark`, `amber`, `amberDark`, `green`, `greenDark`,
  `blue`, `blueDark`), published as `--strata-primitive-<family>-<step>` for
  inspection tooling only.
- **Semantic roles** — the stable contract components consume, defined per
  theme in `tokens.json → semantic.<theme>` and emitted as
  `--strata-color-*`.
- **Special palettes** — `syntax`, `syntaxDocs` and `tagHue`, justified
  exceptions documented below.

## Semantic roles

Defined for both `light` and `dark`; every pair is contrast-validated.

| Group    | Roles                                                                                                                                    |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Text     | `textPrimary`, `textSecondary`, `textDisabled` (muted, non-text role)                                                                    |     |
| Surfaces | `surfacePage`, `surfaceDefault`, `surfaceRaised`, `surfaceSubtle`, `surfaceHover`, `surfaceSelected` (accent-tinted)                     |
| Actions  | `actionPrimary`, `actionHover`, `actionForeground`                                                                                       |
| Borders  | `borderSubtle`, `borderStrong`                                                                                                           |
| Focus    | `focusRing`                                                                                                                              |
| Overlay  | `overlay`, `overlayForeground` (theme-independent scrim and inverse ink)                                                                 |
| Accent   | `accentLink`, `accentFocus` (emitted only when `accent.enabled`)                                                                         |
| Status   | `statusError`, `statusWarning`, `statusSuccess`, `statusInfo` — each with `Background`, `Border`, `Accent`, `Strong`, `Solid`, `OnSolid` |

There is intentionally **no `textMuted` role**: the next Sand step below
`textSecondary` (`sand.10`) drops to ~2.7–3.8:1 on tinted surfaces, below WCAG
AA. `textSecondary` is the floor for readable supporting text; weaker emphasis
is carried by size, weight and spacing, not by a third ink.

`overlay`/`overlayForeground` resolve to fixed dark/light values in both
themes — a scrim stays dark over dark UI, and inverse ink stays light.

`surfaceSelected` is the chromatic interaction surface: it resolves to a Teal
tint (`teal.4` light / `tealDark.4` dark) so selected navigation, tabs,
options and rows read as accent states rather than another neutral step.
`surfaceHover` carries a light Teal tint (`teal.3`/`tealDark.3`) so
interactive hover states participate in the same chromatic language as
selection without competing with it — hover is the faintest accent step,
`surfaceSelected` (`teal.4`) the strongest.

`textDisabled` (`sand.9`/`sandDark.9`) exists for clearly inactive text; it is
exempt from AA because disabled controls are exempt, and components
additionally reduce opacity where needed.

Borders follow a two-step contract: `borderSubtle` (`sand.6`) is for
hairline separators and quiet container edges; `borderStrong` (`sand.10`)
is the perceptible boundary for interactive controls (inputs, selects,
field chrome, steppers) and must hold ~3:1 against page and default
surfaces — it is validator-enforced. Never use `borderSubtle` where a
control boundary is required to identify the control.

## Light and dark

Each theme resolves its own Sand/SandDark (and status family) steps; palettes
are designed independently, never by inversion. `data-theme="light|dark"` on
`<html>` selects the theme; `auto` removes the attribute so
`prefers-color-scheme` applies. The `strata-theme` cookie lets servers emit
`data-theme` before first paint (no FOUC); `localStorage` is the client
fallback.

## Semantic status palette

Four functional statuses — `error`, `warning`, `success`, `info` — each ship a
coherent family of seven roles in `tokens.json → semantic.<theme>`:

| Role       | Token suffix               | Use                                                      |
| ---------- | -------------------------- | -------------------------------------------------------- |
| Foreground | `status<Status>`           | Text and icons on any surface.                           |
| Background | `status<Status>Background` | Tinted surface behind status content.                    |
| Border     | `status<Status>Border`     | Semantic border of a status surface.                     |
| Accent     | `status<Status>Accent`     | Solid indicator: marker dots, filetes, control outlines. |
| Strong     | `status<Status>Strong`     | High-emphasis variant: pressed states, emphasis.         |
| Solid      | `status<Status>Solid`      | Filled chip background for compact status badges.        |
| OnSolid    | `status<Status>OnSolid`    | Ink paired with the solid fill (validated ≥ 4.5:1).      |

Example: `--strata-color-status-error`, `--strata-color-status-error-background`,
`--strata-color-status-error-border`, `--strata-color-status-error-accent`,
`--strata-color-status-error-strong`, `--strata-color-status-error-solid`,
`--strata-color-status-error-on-solid` (and the same for `warning`, `success`,
`info`). CSS names are kebab-cased: `statusErrorBackground` →
`--strata-color-status-error-background`.

### How components consume the palette

Components never mix status colors themselves. The shared utility
`packages/components/src/utils/feedback-styles.ts` maps each tone
(`neutral`, `info`, `success`, `warning`, `error`) to seven custom properties:

- `--strata-feedback-fg` — text and icons.
- `--strata-feedback-bg` — tinted surface.
- `--strata-feedback-border` — semantic border.
- `--strata-feedback-accent` — solid indicator / filete.
- `--strata-feedback-strong` — high-emphasis variant.
- `--strata-feedback-solid` — filled chip background (compact status badges).
- `--strata-feedback-on-solid` — ink paired with the solid fill.

Alert, MessageBar, Badge and NotificationItem all compose
`feedbackToneStyles` and apply the `strata-feedback-tone--<tone>` class, so a
tone looks identical everywhere. `neutral` deliberately resolves to editorial
neutrals — use it for notices that carry no status semantics; do not confuse it
with `info`.

### Two badge families

`strata-badge` keeps semantic statuses and taxonomy categories visually
distinct, even when they share a hue family (error vs red, warning vs yellow,
success vs green):

- **Semantic status** (`tone`): compact chips render the `Solid` fill with the
  paired `OnSolid` ink — a saturated, high-prominence treatment reserved for
  operational states. The state leads with the shared `StatusIndicator`
  geometry (warning = triangle, error = square, success = circle,
  info = diamond) drawn in `currentColor`, never a glyph: icons lose
  legibility at chip size. Notice surfaces (Alert, MessageBar,
  NotificationItem) keep the tinted `Background`/`Border`/`Accent` roles
  instead: a panel is a surface, a badge is a chip.
- **Category / taxonomy** (`hue`): tinted `tagHue` surfaces (`--_tint` fill,
  `--_ink` text, subtle same-family border) — discrete and editorial, never a
  solid status fill.
- `tone` and `hue` are mutually exclusive on one badge: a semantic badge
  resolves its hue to `neutral`, so the two systems cannot express the same
  meaning twice.

Non-feedback components (Diff rows, ReviewChecklist marks, form validation
borders, Button semantic colors) reference the `status*` tokens directly —
foreground for text, `-accent` for indicators and filetes, `-background` for
tinted regions, `-strong` for solid fills.

### Usage rules

| Context  | Treatment                                                                         |
| -------- | --------------------------------------------------------------------------------- |
| Error    | `status-error` text/icon, `-background` surface, `-border` edge, `-accent` filete |
| Warning  | Same roles with `status-warning`                                                  |
| Success  | Same roles with `status-success`                                                  |
| Info     | Same roles with `status-info` (blue; distinct from neutral)                       |
| Neutral  | `surface-subtle` + `text-primary`; no status hue                                  |
| Disabled | Neutrals with reduced emphasis; never a status color                              |
| Selected | `surface-selected` + accent indicator                                             |
| Focus    | `focus-ring` / `accent-focus`, independent of status                              |

**Statuses are never color alone.** Alert renders a distinct Carbon icon per
tone, Badge prefixes status tones with a StatusIndicator shape plus a text
label, `strata-text-field` pairs
`error` with `aria-invalid`, a `role="alert"` message and an icon, and
NotificationItem keeps a text read/unread label — enforced by
`packages/components/test/status.test.ts`.

Light and dark palettes are designed independently: light uses soft tinted
surfaces with deep legible inks; dark uses dark tinted surfaces with luminous
inks — never an inversion of the light values.

## Accent (on by default)

A single accent — Radix Teal — lives in `tokens.json` under `accent` and ships
**enabled**: `--strata-color-accent-link` and `--strata-color-accent-focus` are
emitted for links, focus and selection, and must satisfy the contrast contract
below. Setting `accent.enabled` to `false` removes the accent tokens;
components degrade to ink-on-paper semantics. Components never reference accent
tokens directly; consumers opt in. Disabling the accent never disables the
semantic status palette — functional color is not the accent.

## Special palettes (justified exceptions)

These palettes are governed by `tokens.json` and the validator; they are not a
second interface palette.

- **`syntax` / `syntaxDocs`** — code and documentation highlighting. `syntax`
  reuses Sand steps for component code blocks; `syntaxDocs` holds a curated
  light/dark hex set for catalog documentation code, chosen for legibility on
  `surfaceSubtle` (≥ 4.5:1 enforced). Consumed only via
  `--strata-color-syntax-*` variables.
- **`tagHue`** — taxonomy hues (red, orange, yellow, green, blue, indigo,
  violet) emitted as `--strata-tag-<hue>-ink` / `-tint`, consumed only by
  tag-like components. A hue never carries status meaning; a status never
  borrows a taxonomy hue. `<html data-tag-hues="mono">` (or
  `tagHue.enabled: false`) collapses them to the ink ramp.

## Compatibility aliases (deprecated)

The `monochrome` section of `tokens.json` is retained only as a compatibility
shim: `black` and `white` keep emitting `--strata-color-black` /
`--strata-color-white` for external consumers, but they resolve to the same
values as `overlay` / `overlay-foreground` and new code must not use them. The
former `gray*` ramp was removed — it had no consumers and duplicated the Sand
primitive scale; the design-rules lint and the architecture tests prevent its
return.

## Contrast contract

`packages/tokens/validate.mjs` (single source; `tooling/token-validator` is a
delegating shim) enforces WCAG contrast on the real token pairs, in both
themes:

- Required semantic roles must exist and resolve for every theme.
- Text (`textPrimary`, `textSecondary`) on every surface: **≥ 4.5:1**.
- `overlayForeground` on `overlay`: **≥ 4.5:1**.
- Status foreground and strong roles on every surface **and** on their own
  background: **≥ 4.5:1**.
- Status accent on its background and on surfaces: **≥ 3:1**.
- Status border on its background: **≥ 2:1**.
- `focusRing` on `surfacePage`: **≥ 3:1** (also on default, raised, subtle).
- Label text on `actionPrimary`/`actionHover`: **≥ 4.5:1**.
- `accentLink` on all surfaces: **≥ 4.5:1**; `accentFocus` on `surfacePage`:
  **≥ 3:1**.
- `syntax` and `syntaxDocs` inks on `surfaceSubtle`: **≥ 4.5:1**.
- `tagHue` ink on its tint and on every surface: **≥ 4.5:1**.

Borders (`borderSubtle`/`borderStrong`) are hairlines, not sole component
identifiers — focus rings, labels and status borders carry the identification
role, so they are not held to the 3:1 non-text threshold.

## Hardcoded colors

Functional and interface colors must come from the token system. Literal hex,
`rgb()`/`rgba()`/`hsl()` values and per-component palettes are forbidden in
`packages/components` and `integrations/aspnet/src` (enforced by
`tooling/lint/design-rules.mjs`). The only justified exceptions are
self-contained scales with their own meaning (data visualizations) and the
token-governed `syntax`/`syntaxDocs`/`tagHue` palettes above.

**If a screen stays coherent with every non-neutral pixel removed, it is
behaving correctly.**
