import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
// src/tokens.json stores "@palette.step" references; the public contract is
// the resolved artifact emitted by build-css.mjs to dist/tokens.json.
const tokensPath = path.resolve(here, "../../tokens/dist/tokens.json");
const tokens = JSON.parse(fs.readFileSync(tokensPath, "utf8"));

function luminance(hex: string) {
  const c = hex.replace("#", "");
  const channel = (i: number) => {
    const v = parseInt(c.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const SURFACES = [
  "surfacePage",
  "surfaceDefault",
  "surfaceRaised",
  "surfaceSubtle",
  "surfaceHover",
  "surfaceSelected",
];

describe("monochrome neutral ramp", () => {
  // The Radix foundations contract replaced the retired strictMonochrome /
  // monochromeStatus status map with a single neutral ramp; statuses are
  // chromatic roles under semantic.* (covered by semantic-color.test.ts).
  it("tokens define a resolved neutral ramp", () => {
    expect(tokens).toHaveProperty("monochrome");
    const ramp = tokens.monochrome as Record<string, string>;
    expect(Object.keys(ramp).length).toBeGreaterThan(0);
    for (const [name, value] of Object.entries(ramp))
      expect(value, `monochrome.${name}`).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });
});

describe("taxonomy tag hues", () => {
  const hues = ["red", "orange", "yellow", "green", "blue", "indigo", "violet"];
  it.each(["light", "dark"] as const)(
    "%s hues keep AA ink on tint and surfaces",
    (theme) => {
      const surfaces = SURFACES.map((key) => tokens.semantic[theme][key]);
      for (const hue of hues) {
        const { ink, tint } = tokens.tagHue[theme][hue];
        expect(contrast(ink, tint), `${hue} ink/tint`).toBeGreaterThanOrEqual(
          4.5,
        );
        for (const bg of surfaces)
          expect(contrast(ink, bg), `${hue} on ${bg}`).toBeGreaterThanOrEqual(
            4.5,
          );
      }
    },
  );
  it("emits hue variables and a mono opt-out", () => {
    const css = fs.readFileSync(
      path.resolve(here, "../../tokens/dist/styles.css"),
      "utf8",
    );
    expect(css).toContain("--strata-tag-violet-ink");
    expect(css).toContain(':root[data-tag-hues="mono"]');
  });
});
