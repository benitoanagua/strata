import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { focusRingStyles } from "../src/utils/interaction-styles.js";
import { StrataIconButton } from "../src/elements/IconButton/IconButton.js";
import { StrataCloseButton } from "../src/elements/CloseButton/CloseButton.js";

const buttonCss = fs.readFileSync(
  path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../src/elements/Button/Button.css",
  ),
  "utf8",
);

describe("shared button interaction anatomy", () => {
  it("keeps IconButton and CloseButton on the shared focus-ring primitive", () => {
    expect(StrataIconButton.styles).toContain(focusRingStyles);
    expect(StrataCloseButton.styles).toContain(focusRingStyles);
  });

  it("keeps Button's light-DOM focus treatment equivalent to the shared primitive", () => {
    expect(buttonCss).toMatch(
      /\.strata-button:focus-visible\s*\{\s*outline:\s*2px solid var\(--strata-color-focus-ring\);\s*outline-offset:\s*2px;\s*\}/,
    );
  });

  it("keeps icon and close affordances visually component-owned", () => {
    const iconButtonCss = StrataIconButton.styles
      .map((style) => style.cssText)
      .join("\\n");
    const closeButtonCss = StrataCloseButton.styles
      .map((style) => style.cssText)
      .join("\\n");
    expect(iconButtonCss).toContain('button[aria-pressed="true"]');
    expect(closeButtonCss).toContain("button:active");
    expect(buttonCss).toContain(".strata-button--variant-");
  });
});
