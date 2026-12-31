// @vitest-environment jsdom
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { beforeAll, describe, expect, it, vi } from "vitest";

const here = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(here, "..");
const repoRoot = path.resolve(pkgRoot, "../..");
const distDir = path.join(pkgRoot, "dist/strata-web");
const buildScript = path.join(pkgRoot, "scripts/build.mjs");

beforeAll(() => {
  if (!fs.existsSync(path.join(distDir, "strata-wiki.js"))) {
    execFileSync(process.execPath, [buildScript], { stdio: "pipe" });
  }
});

describe("@strata/integration-aspnet isolated Wiki runtime bundle", () => {
  it("registers every Wiki element, including the theme toggle, and excludes media/extra elements", async () => {
    const fetchSpy = vi.fn(() => {
      throw new Error("Network fetch must not be called for bundled icons");
    });
    vi.stubGlobal("fetch", fetchSpy);

    const bundleUrl = pathToFileURL(path.join(distDir, "strata-wiki.js")).href;
    const mod = (await import(bundleUrl)) as {
      STRATA_WIKI_TAGS: readonly string[];
      STRATA_COMPONENT_PROFILES: Record<string, string>;
      setStrataTheme: (theme: "light" | "dark") => void;
      getStrataTheme: () => "light" | "dark";
    };

    const manifest = JSON.parse(
      fs.readFileSync(path.join(distDir, "manifest.json"), "utf8"),
    ) as {
      elements: string[];
      profiles: {
        wiki: { elements: string[] };
        media: { elements: string[] };
        extra: { elements: string[] };
      };
    };

    expect(mod.STRATA_WIKI_TAGS).toContain("strata-theme-toggle");
    expect(mod.STRATA_WIKI_TAGS).toContain("strata-accordion-item");
    expect(customElements.get("strata-accordion-item")).toBeDefined();
    // The old tag remains a runtime compatibility alias; the manifest keeps
    // the canonical strata-filters name as the profile entry.
    expect(customElements.get("strata-filter-bar")).toBeDefined();
    expect(manifest.profiles.wiki.elements).toContain("strata-theme-toggle");
    expect(typeof mod.setStrataTheme).toBe("function");
    expect(typeof mod.getStrataTheme).toBe("function");

    for (const tagName of manifest.profiles.wiki.elements) {
      expect(
        customElements.get(tagName),
        `missing Wiki custom element ${tagName}`,
      ).toBeDefined();
    }

    const excludedElements = [
      ...manifest.profiles.media.elements,
      ...manifest.profiles.extra.elements,
    ];
    expect(excludedElements.length).toBeGreaterThan(0);
    for (const tagName of excludedElements) {
      expect(
        customElements.get(tagName),
        `non-Wiki element registered by Wiki bundle: ${tagName}`,
      ).toBeUndefined();
    }

    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
