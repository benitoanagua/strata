import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const tokensPath = path.resolve(here, "../../tokens/src/tokens.json");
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

const STATUSES = [
  "statusError",
  "statusWarning",
  "statusSuccess",
  "statusInfo",
];
const STATUS_SUFFIXES = ["", "Background", "Border", "Accent", "Strong"];
const TEXT_GRADE = ["", "Accent", "Strong"];
const SURFACES = [
  "surfacePage",
  "surfaceDefault",
  "surfaceRaised",
  "surfaceSubtle",
  "surfaceHover",
  "surfaceSelected",
];

describe("strict-monochrome status colors", () => {
  it("tokens define the flag and a grayscale status map for every role", () => {
    expect(tokens).toHaveProperty("strictMonochrome");
    for (const theme of ["light", "dark"] as const)
      for (const status of STATUSES)
        for (const suffix of STATUS_SUFFIXES) {
          const value = tokens.monochromeStatus[theme][`${status}${suffix}`];
          expect(value, `${theme}.${status}${suffix}`).toMatch(
            /^#[0-9A-Fa-f]{6}$/,
          );
        }
  });

  it("text-grade monochrome roles stay grayscale and keep WCAG AA", () => {
    for (const theme of ["light", "dark"] as const) {
      const surfaces = SURFACES.map((key) => tokens.semantic[theme][key]);
      for (const status of STATUSES) {
        const bg = tokens.monochromeStatus[theme][`${status}Background`];
        for (const suffix of TEXT_GRADE) {
          const value = tokens.monochromeStatus[theme][`${status}${suffix}`];
          const [r, g, b] = [1, 3, 5].map((i) =>
            parseInt(value.slice(i, i + 2), 16),
          );
          expect(r, `${theme}.${status}${suffix}`).toBe(g);
          expect(g, `${theme}.${status}${suffix}`).toBe(b);
          for (const surface of [...surfaces, bg])
            expect(
              contrast(value, surface),
              `${status}${suffix} ${value} on ${surface}`,
            ).toBeGreaterThanOrEqual(4.5);
        }
        // Backgrounds/borders are surface neutrals, not required to be gray.
        expect(
          contrast(tokens.monochromeStatus[theme][`${status}Accent`], bg),
        ).toBeGreaterThanOrEqual(3);
        expect(
          contrast(tokens.monochromeStatus[theme][`${status}Border`], bg),
        ).toBeGreaterThanOrEqual(2);
      }
    }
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
