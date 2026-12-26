# @strata-design-system/tokens

STRATA design tokens — semantic colors, spacing, typography, geometry and elevation — as CSS custom properties and JSON.

## Install

\`\`\`bash
npm install @strata-design-system/tokens
\`\`\`

## Usage

\`\`\`css
@import "@strata-design-system/tokens/styles.css";
@import "@strata-design-system/tokens/fonts.css";
\`\`\`

\`\`\`ts
import tokens from "@strata-design-system/tokens/tokens.json" with { type: "json" };
\`\`\`

All public variables use the \`--strata-*\` prefix. Consumers use STRATA semantic variables only; they must not depend on Radix primitive names.

## Color architecture

The build-time dependency \`@radix-ui/colors@3.0.0\` supplies the official Sand, Teal, Red, Amber, Green and Blue scales in Light and Dark variants. The token generator resolves references in \`src/tokens.json\` and emits \`--strata-primitive-*\` variables plus stable semantic aliases such as \`--strata-color-surface-page\`, \`--strata-color-action-primary\` and \`--strata-color-status-error\`.

Radix is a development dependency of this package only. It is not required by applications at runtime. Existing neutral aliases remain emitted for compatibility while consumers migrate to semantic tokens.

Light and Dark are selected with \`data-theme="light"\` / \`data-theme="dark"\`; without an explicit attribute, the system preference is respected (see \`@strata-design-system/core\`).

## Fonts

\`fonts.css\` imports Source Serif 4, Source Sans 3 and Source Code Pro from Google Fonts. Fonts are never bundled. For self-hosting, skip this stylesheet and declare the same families yourself.

## License

MIT
