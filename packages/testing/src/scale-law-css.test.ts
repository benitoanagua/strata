import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..", "..");

const files = [
  path.join(root, "packages/components/src/elements/Button/Button.css"),
  path.join(root, "packages/components/src/elements/Card/Card.css"),
  path.join(root, "packages/components/src/elements/Surface/Surface.ts"),
];

function read(name: string) {
  return fs.readFileSync(name, "utf8");
}

describe("STRATA component geometry follows the Scale Law", () => {
  it("uses increasing structural tokens for small, medium and large treatments", () => {
    const source = files.map(read).join("\n");
    expect(source).toContain("var(--strata-radius-small)");
    expect(source).toContain("var(--strata-radius-medium)");
    expect(source).toContain("var(--strata-radius-large)");
    expect(source).toContain("var(--strata-border-small)");
    expect(source).toContain("var(--strata-border-large)");
    // Resting elevation is 0: these resting components never cast a shadow
    // nor reference elevation tokens.
    expect(source).not.toContain("--strata-elevation-");
    expect(source).not.toContain("--strata-component-elevation");
    for (const match of source.matchAll(/box-shadow\s*:\s*([^;]+)/g))
      expect(match[1].trim()).toBe("none");
  });

  it("only floating layers cast shadows, and only through shadow tokens", () => {
    const layers = [
      "Popover/Popover.ts",
      "Modal/Modal.css",
      "Drawer/Drawer.css",
      "Alert/Alert.ts",
      "StrataBase.ts",
      "Select/Select.ts",
      "DateField/DateField.ts",
      "AppShell/AppShell.ts",
      // Cite preview card renders through the shared floating layer.
      "Cite/Cite.ts",
    ];
    const floating = new Set(layers);
    const elements = path.join(root, "packages/components/src/elements");
    const found = new Set<string>();
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(ts|css)$/.test(entry.name)) {
          const rel = path.relative(elements, full).split(path.sep).join("/");
          for (const m of read(full).matchAll(/box-shadow\s*:\s*([^;]+)/g)) {
            const value = m[1].trim();
            if (value === "none") continue;
            expect(value).toMatch(/^var\(--strata-shadow-(popover|modal)\)$/);
            found.add(rel);
          }
        }
      }
    };
    walk(elements);
    for (const rel of found) expect(floating.has(rel)).toBe(true);
    expect(found.has("Popover/Popover.ts")).toBe(true);
    expect(found.has("Modal/Modal.css")).toBe(true);
  });

  it("radius grows monotonically with physical size and never exceeds 12px", () => {
    const tokens = JSON.parse(
      read(path.join(root, "packages/tokens/src/tokens.json")),
    );
    const order = ["micro", "small", "medium", "large", "hero"];
    let previous = -1;
    for (const size of order) {
      const radius = tokens.scale[size].radius;
      expect(radius).toBeGreaterThanOrEqual(previous);
      expect(radius).toBeLessThanOrEqual(12);
      expect(tokens.scale[size].elevation).toBe(0);
      previous = radius;
    }
    expect(tokens.scale.micro.radius).toBe(0);
    expect(tokens.scale.hero.radius).toBeGreaterThan(tokens.scale.small.radius);
  });
});
