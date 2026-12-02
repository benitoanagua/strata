# @strata-design-system/tokens

STRATA design tokens — colors, spacing, typography and the physical scale — as CSS custom properties and JSON.

## Install

```bash
npm install @strata-design-system/tokens
```

## Usage

```css
@import "@strata-design-system/tokens/styles.css";
@import "@strata-design-system/tokens/fonts.css"; /* optional: loads Source Serif 4, Source Sans 3 and Source Code Pro from Google Fonts */
```

```ts
import tokens from "@strata-design-system/tokens/tokens.json" with { type: "json" };
```

All variables use the `--strata-*` prefix. Dark mode is driven by `data-theme="dark"` on `<html>` (see `@strata-design-system/core`).

## Fonts

`fonts.css` imports the font families from Google Fonts at runtime and the fonts are never bundled. If you need self-hosting (privacy regulations, offline use), skip `fonts.css` and declare the same families yourself.

## License

MIT
