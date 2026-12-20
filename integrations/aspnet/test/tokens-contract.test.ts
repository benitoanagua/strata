import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";

const here = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(here, "..");
const distDir = path.join(pkgRoot, "dist/strata-web");
const buildScript = path.join(pkgRoot, "scripts/build.mjs");

let css = "";

beforeAll(() => {
  if (!fs.existsSync(path.join(distDir, "strata.css"))) {
    execFileSync(process.execPath, [buildScript], { stdio: "pipe" });
  }
  css = fs.readFileSync(path.join(distDir, "strata.css"), "utf8");
});

describe("ASP.NET strata.css token contract", () => {
  it("bundles the same generated token stylesheet as the packages", () => {
    // Overlay roles, z-index layers and semantic surfaces must arrive through
    // the shared artifact — the integration never redefines them.
    for (const token of [
      "--strata-color-overlay:",
      "--strata-color-overlay-foreground:",
      "--strata-color-surface-page:",
      "--strata-color-action-primary:",
      "--strata-z-popover:",
      "--strata-z-modal:",
      "--strata-z-drag-overlay:",
      "--strata-shadow-modal:",
    ]) {
      expect(css, token).toContain(token);
    }
  });

  it("ships both light and dark theme blocks", () => {
    expect(css).toContain('[data-theme="light"]');
    expect(css).toContain('[data-theme="dark"]');
    expect(css).toContain("prefers-color-scheme: dark");
  });

  it("does not emit retired monochrome gray aliases", () => {
    expect(css).not.toMatch(/--strata-color-gray-/);
  });
});
