# STRATA Design Laws

## 1. Scale and geometry

**Physical scale determines structural weight through spacing, filetes and a gentle radius; semantic elevation describes actual spatial layering.**

\`micro → small → medium → large → hero\`

Radius grows monotonically: \`0 / 2 / 4 / 8 / 12 px\`. It is affordance, not decoration. Editorial structure (tables, prose, dividers and full-bleed bands) stays square; controls and interactive surfaces may use the scale. Nested radii follow inner = outer − padding and never exceed the parent. Borders use 0, 0.5 or 1 px tokens.

## 2. Balanced elevation

**Depth clarifies hierarchy; it is not decoration.**

STRATA uses four semantic levels: none, card, popover and modal. Cards may use a restrained resting shadow when separation cannot be achieved clearly with tonal surfaces and borders. Popovers and modals receive stronger layered shadows. Shadows must use \`--strata-shadow-card\`, \`--strata-shadow-popover\` or \`--strata-shadow-modal\`; literal component shadows are forbidden. The physical \`--strata-elevation-*\` scale remains zero and is not a substitute for semantic layer tokens.

## 3. Color architecture

**Radix supplies the scales. STRATA defines the roles. Components consume STRATA semantics.**

The primitive foundation is Radix Colors 3.0.0:

- **Sand**: warm neutral surfaces, borders and text.
- **Teal**: primary identity, links, focus and actions.
- **Red, Amber, Green and Blue**: destructive/error, warning, success and informational feedback.

Each selected family has Light and Dark scales. The package generator resolves these primitives at build time. Radix is not a runtime dependency of consumers. Public component styles must never reference primitive Radix tokens or hard-coded colors.

The semantic contract includes page/surface roles, foreground roles, borders, actions, focus and functional feedback. Semantic tokens are stable even if the underlying palette changes.

## 4. Accessible color use

Color never carries meaning alone. Status treatments pair hue with text, iconography, shape or a border. Links remain identifiable, focus indicators remain visible, and disabled states must not be confused with active or selected states.

Semantic status and taxonomy category are different languages: status tones may fill solid with their paired on-solid ink (compact badges), while taxonomy hues stay tinted and discrete — a category never borrows a status fill, and a status never borrows a taxonomy tint.

Text must meet WCAG 2.2 AA contrast (4.5:1 for normal text, 3:1 for large text). Non-text controls and focus indicators must meet the applicable 3:1 contrast requirement. Validate actual foreground/background pairs in both themes; a palette's intended role is not an accessibility certification.

## 5. Typography

**Typography carries hierarchy before containers do.**

Source Serif 4 is the reading family. Source Sans 3 is the interface family. Source Code Pro is reserved for code, identifiers and aligned data. Fonts load from Google Fonts and are never bundled.

Sizes come from \`--strata-type-*\` tokens. Interface headings stay modest (≤24 px); display sizes are reserved for editorial titles. Reading measure is capped near 70ch.

## 6. Iconography

Iconify is used directly. \`@iconify-json/carbon\` is the only permitted icon collection. Icons align to text baselines and use the shared icon-size tokens.

## 7. Editorial composition

Use whitespace, columns, metadata and simple dividers before adding another container. Use tonal surfaces and subtle borders to distinguish groups without nesting unnecessary cards.

**Distribution follows the container, not the viewport.** Multi-region layouts (`strata-page-layout`) switch columns with inline-size container queries on their own wrapper, so a narrow card or panel never inherits desktop columns from a wide window. Thresholds come from real measures (reading measure, rail floors), not copied viewport breakpoints.

## 8. Motion

**Motion explains change; it never decorates.**

Durations are \`--strata-motion-fast|normal|slow\` and curves are \`--strata-ease-standard\`, \`--strata-ease-enter\` and \`--strata-ease-exit\`. Components use these tokens rather than literal curves. Under \`prefers-reduced-motion: reduce\`, motion durations collapse to zero and non-essential animations are disabled.

## 9. Layering

**Page-level stacking uses named z-index tokens; local stacking stays inside the component.**

Floating and fixed layers consume `--strata-z-*` variables published from `tokens.json → zIndex` (`sticky`, `stickyActive`, `floatingControl`, `progress`, `modal`, `modalContent`, `drawer`, `messageBar`, `popover`, `overlayPanel`, `alert`, `dragOverlay`). Literal z-index values below 20 are only acceptable for stacking _inside_ a component's own context (inset decorations, local overlays); the design-rules lint rejects page-level literals. The order is contract-checked by the token validator: sticky < floating controls < progress/modal < drawer < message bar < popovers < overlay panels < alerts < drag overlays.

Anchored overlays that must escape ancestor clipping (Select listboxes, Tooltip bubbles) render through the shared `floating-layer` portal: a click-through `position: fixed` host appended to `document.body`, stacked at `--strata-z-popover`, carrying the owner's `data-theme` scope. The portal is a plain element, not a shadow root, so ARIA IDREFs keep resolving; components mirror the few references that would otherwise cross the boundary (`aria-activedescendant`, the listbox's `aria-labelledby`) as visually-hidden clones. Styles reach the layer through cached constructable stylesheets — never inline `style` attributes (strict CSP) and never the shared `strataComponentStyles` reset, which stays shadow-scoped.

## 10. Theming

Light, Dark and Auto are first-class modes. Components consume the same semantic variables in every theme. Theme changes must not require component-specific overrides, flash an incorrect theme on first paint, or change component APIs.
