# STRATA Scale Law

Physical size is the input to structural weight, expressed the LaTeX way:
**filetes, space and a gentle radius instead of resting elevation**.

`micro < small < medium < large < hero`

| Scale  | Radius | Border | Typical use                                      |
| ------ | ------ | ------ | ------------------------------------------------ |
| micro  | 0      | 0      | filetes, tables, prose blocks, full-bleed bands  |
| small  | 2 px   | 0.5 px | tags, chips                                      |
| medium | 4 px   | 1 px   | buttons, inputs, popovers, **all control sizes** |
| large  | 8 px   | 1 px   | cards, modals, bottom sheets                     |
| hero   | 12 px  | 1 px   | featured media and landing panels                |

- **Radius** stays within **0–12 px** and is non-decreasing across the scale.
  It is affordance: touchable or openable things soften, editorial structure
  stays square. Nested radii follow _inner = outer − padding_.
- **Interactive controls** (Button, IconButton, CloseButton, TextField,
  NumberField, Textarea, Select, DateField, SearchField, FileUpload,
  ThemeToggle, Tab, Switch track) always use `--strata-radius-medium` (4 px)
  in every size; size only changes height, padding and typography. Containers
  (Card, Modal, Drawer, media) follow the growing scale.
- **Borders** are filetes of **0, 0.5 or 1 px** (`--strata-border-*`),
  non-decreasing across the scale.
- **Resting elevation is 0**: every `--strata-elevation-*` resolves to `none`.
  Only **floating layers** (popover, modal, drawer, snackbar) may cast a
  _paper shadow_ via `--strata-shadow-popover` or `--strata-shadow-modal`,
  always together with their hairline. Resting components never use them.
- Circular controls (switches, avatars, spinners, carousel dots) may keep
  `50%`/`999px`/`9999px` radii — they are circles, not rounded rectangles.
  `strata-badge` is a capsule in every variant (status tones, taxonomy hues,
  removable and interactive) with `border-radius: 9999px`, which yields
  straight sides and semicircular ends rather than an ellipse (explicit lint
  allowlist entry).
- Importance and semantic color cannot override physical scale; larger
  components differ through space, typography and radius, not heavier chrome.
