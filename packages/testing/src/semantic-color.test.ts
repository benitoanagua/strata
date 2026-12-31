import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
// src/tokens.json stores "@palette.step" references; the public contract is
// the resolved artifact emitted by build-css.mjs to dist/tokens.json.
const tokens = JSON.parse(
  fs.readFileSync(path.resolve(here, "../../tokens/dist/tokens.json"), "utf8"),
);
const stylesCss = fs.readFileSync(
  path.resolve(here, "../../tokens/dist/styles.css"),
  "utf8",
);

const STATUSES = [
  "statusError",
  "statusWarning",
  "statusSuccess",
  "statusInfo",
];
const ROLES = ["", "Background", "Border", "Accent", "Strong"];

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

const kebab = (key: string) =>
  key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

describe("semantic status palette", () => {
  it("defines the full role family for every status in both themes", () => {
    for (const theme of ["light", "dark"] as const)
      for (const status of STATUSES)
        for (const role of ROLES) {
          const key = `${status}${role}`;
          expect(tokens.semantic[theme][key], `${theme}.${key}`).toMatch(
            /^#[0-9A-Fa-f]{6}$/,
          );
        }
  });

  it("designs light and dark palettes independently", () => {
    for (const status of STATUSES)
      for (const role of ROLES) {
        const key = `${status}${role}`;
        expect(tokens.semantic.light[key]).not.toBe(tokens.semantic.dark[key]);
      }
  });

  it("keeps the four statuses visually distinct within each theme", () => {
    for (const theme of ["light", "dark"] as const) {
      const inks = STATUSES.map((s) => tokens.semantic[theme][s]);
      expect(new Set(inks).size).toBe(STATUSES.length);
      const bgs = STATUSES.map((s) => tokens.semantic[theme][`${s}Background`]);
      expect(new Set(bgs).size).toBe(STATUSES.length);
    }
  });

  it("emits every semantic role as a CSS custom property", () => {
    for (const theme of ["light", "dark"] as const)
      for (const status of STATUSES)
        for (const role of ROLES) {
          const cssName = `--strata-color-${kebab(`${status}${role}`)}`;
          expect(stylesCss, cssName).toContain(`${cssName}:`);
        }
  });

  it("has no obsolete or duplicate status tokens", () => {
    const semanticKeys = Object.keys(tokens.semantic.light);
    for (const status of STATUSES) {
      expect(semanticKeys).toContain(status);
      for (const role of ROLES.slice(1))
        expect(semanticKeys).toContain(`${status}${role}`);
    }
    // The retired monochrome info treatment must not come back.
    expect(JSON.stringify(tokens)).not.toContain('"statusInfoNeutral"');
  });

  it("keeps status hues independent from taxonomy hues", () => {
    // Status roles live under semantic.*, tag hues under tagHue.* — a hue
    // change must never redefine a status color.
    for (const hue of Object.keys(tokens.tagHue.light)) {
      expect(hue.startsWith("status")).toBe(false);
    }
    for (const status of STATUSES) {
      expect(tokens.tagHue.light[status]).toBeUndefined();
      expect(tokens.tagHue.dark[status]).toBeUndefined();
    }
  });

  it("validates real foreground/background pairs, not just surfaces", () => {
    for (const theme of ["light", "dark"] as const) {
      const s = tokens.semantic[theme];
      const surfaces = [
        s.surfacePage,
        s.surfaceDefault,
        s.surfaceRaised,
        s.surfaceSubtle,
        s.surfaceHover,
        s.surfaceSelected,
      ];
      for (const status of STATUSES) {
        const bg = s[`${status}Background`];
        for (const role of [status, `${status}Strong`])
          for (const surface of [...surfaces, bg])
            expect(
              contrast(s[role], surface),
              `${theme}.${role} on ${surface}`,
            ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrast(s[`${status}Accent`], bg),
          `${theme}.${status}Accent on bg`,
        ).toBeGreaterThanOrEqual(3);
        expect(
          contrast(s[`${status}Border`], bg),
          `${theme}.${status}Border on bg`,
        ).toBeGreaterThanOrEqual(2);
      }
    }
  });
});
