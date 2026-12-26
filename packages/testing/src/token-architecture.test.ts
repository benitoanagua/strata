import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..", "..");

const tokens = JSON.parse(
  fs.readFileSync(path.resolve(here, "../../tokens/dist/tokens.json"), "utf8"),
);
const stylesCss = fs.readFileSync(
  path.resolve(here, "../../tokens/dist/styles.css"),
  "utf8",
);

const Z_LAYERS = [
  "sticky",
  "sticky-active",
  "floating-control",
  "progress",
  "modal",
  "modal-content",
  "drawer",
  "message-bar",
  "popover",
  "overlay-panel",
  "alert",
  "drag-overlay",
];

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "dist" && entry.name !== "node_modules")
        walk(full, out);
    } else if (/\.(ts|css|svelte)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

const componentSources = [
  ...walk(path.join(root, "packages/components/src")),
  ...walk(path.join(root, "apps/catalog/src")),
];

describe("semantic overlay roles", () => {
  it("resolves overlay and overlayForeground in both themes", () => {
    for (const theme of ["light", "dark"] as const) {
      expect(tokens.semantic[theme].overlay).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(tokens.semantic[theme].overlayForeground).toMatch(
        /^#[0-9A-Fa-f]{6}$/,
      );
    }
  });

  it("emits overlay variables in the published stylesheet", () => {
    expect(stylesCss).toContain("--strata-color-overlay:");
    expect(stylesCss).toContain("--strata-color-overlay-foreground:");
  });
});

describe("monochrome compatibility aliases", () => {
  it("keeps only black and white as deprecated aliases", () => {
    expect(Object.keys(tokens.monochrome).sort()).toEqual(["black", "white"]);
    expect(stylesCss).toContain("--strata-color-black:");
    expect(stylesCss).toContain("--strata-color-white:");
  });

  it("no longer emits the retired gray ramp", () => {
    expect(stylesCss).not.toMatch(/--strata-color-gray-/);
  });

  it("components consume semantic roles instead of monochrome aliases", () => {
    const offenders = componentSources.filter((file) =>
      /var\(--strata-color-(black|white|gray-)/.test(
        fs.readFileSync(file, "utf8"),
      ),
    );
    expect(offenders).toEqual([]);
  });
});

describe("z-index layer tokens", () => {
  it("publishes every layer as a --strata-z-* variable", () => {
    for (const layer of Z_LAYERS)
      expect(stylesCss).toContain(`--strata-z-${layer}:`);
  });

  it("keeps the layer order monotonic in tokens.json", () => {
    const z = tokens.zIndex as Record<string, number>;
    const order = [
      "sticky",
      "stickyActive",
      "floatingControl",
      "progress",
      "modal",
      "modalContent",
      "drawer",
      "messageBar",
      "popover",
      "overlayPanel",
      "alert",
      "dragOverlay",
    ];
    for (let i = 1; i < order.length; i++)
      expect(
        z[order[i]],
        `${order[i - 1]} < ${order[i]}`,
      ).toBeGreaterThanOrEqual(z[order[i - 1]]);
  });

  it("design-rules lint guards the same contracts", () => {
    const lint = fs.readFileSync(
      path.join(root, "tooling/lint/design-rules.mjs"),
      "utf8",
    );
    expect(lint).toContain("deprecatedColorToken");
    expect(lint).toContain("primitiveColorToken");
    expect(lint).toContain("literalZIndex");
    expect(lint).toMatch(/--strata-color-\(\?:black\|white\|gray/);
    expect(lint).toMatch(/--strata-primitive-/);
  });

  it("ViewerSettings delegates floating positioning to Popover", () => {
    const source = fs.readFileSync(
      path.join(
        root,
        "packages/components/src/elements/ViewerSettings/ViewerSettings.ts",
      ),
      "utf8",
    );
    const css = fs.readFileSync(
      path.join(
        root,
        "packages/components/src/elements/ViewerSettings/ViewerSettings.css",
      ),
      "utf8",
    );
    expect(source).toContain("<strata-popover");
    expect(css).not.toMatch(/position:\\s*absolute/);
    expect(css).not.toMatch(/z-index:/);
  });

  it("floating layers reference z tokens instead of literals", () => {
    const floating = [
      "elements/ReadingProgress/ReadingProgress.ts",
      "elements/Alert/Alert.ts",
      "elements/Drawer/Drawer.css",
      "elements/Popover/Popover.ts",
      "elements/DateField/DateField.ts",
      "elements/Select/Select.ts",
      "elements/MessageBar/MessageBar.css",
      "elements/BackToTop/BackToTop.ts",
      "elements/Modal/Modal.css",
      "elements/StrataBase.ts",
      "elements/Sortable/Sortable.ts",
      "elements/Sticky/Sticky.css",
    ];
    for (const rel of floating) {
      const source = fs.readFileSync(
        path.join(root, "packages/components/src", rel),
        "utf8",
      );
      expect(source, rel).toContain("var(--strata-z-");
      expect(source, rel).not.toMatch(/z-index:\s*\d{2,}/);
    }
  });
});
