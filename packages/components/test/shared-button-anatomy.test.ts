import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { focusRingStyles } from "../src/utils/interaction-styles.js";
import { StrataIconButton } from "../src/elements/IconButton/IconButton.js";
import { StrataCloseButton } from "../src/elements/CloseButton/CloseButton.js";

const buttonCss = fs.readFileSync(
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/elements/Button/Button.css"),
  "utf8",
);

describe("shared button interaction anatomy", () => {
  it("keeps IconButton and CloseButton on the shared focus-ring primitive", () => {
    expect(StrataIconButton.styles.cssText).toContain(focusRingStyles.cssText);
    expect(StrataCloseButton.styles[1].cssText).toContain(focusRingStyles.cssText);
  });

  it("keeps Button's light-DOM focus treatment equivalent to the shared primitive", () => {
    expect(buttonCss).toMatch(/\.strata-button:focus-visible\s*\{\s*outline:\s*2px solid var\(--strata-color-focus-ring\);\s*outline-offset:\s*2px;\s*\}/);
  });

  it("preserves distinct public responsibilities", () => {
    expect(buttonCss).toContain(".strata-button--variant-");
    expect(StrataIconButton.properties).toHaveProperty("pressed");
    expect(StrataIconButton.properties).toHaveProperty("expanded");
    expect(StrataCloseButton.properties).toHaveProperty("label");
  });
});
