// @vitest-environment jsdom
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const here = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(here, "..");
const repoRoot = path.resolve(pkgRoot, "../..");
const distDir = path.join(pkgRoot, "dist/strata-web");
const buildScript = path.join(pkgRoot, "scripts/build.mjs");

beforeAll(() => {
  if (!fs.existsSync(path.join(distDir, "strata.js"))) {
    execFileSync(process.execPath, [buildScript], { stdio: "pipe" });
  }
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("@strata/integration-aspnet runtime bundle", () => {
  it("registers all catalog custom elements, exports setStrataTheme, and resolves all component Carbon icons offline", async () => {
    const fetchSpy = vi.fn(() => {
      throw new Error("Network fetch must not be called for bundled icons");
    });
    vi.stubGlobal("fetch", fetchSpy);

    const bundleUrl = pathToFileURL(path.join(distDir, "strata.js")).href;
    const mod = (await import(bundleUrl)) as {
      setStrataTheme: (theme: "light" | "dark") => void;
      getStrataTheme: () => "light" | "dark";
      addIcon: (name: string, data: unknown) => boolean;
      addCollection: (data: unknown) => boolean;
      STRATA_COMPONENT_CATALOG: readonly string[];
    };

    const manifest = JSON.parse(
      fs.readFileSync(path.join(distDir, "manifest.json"), "utf8"),
    ) as { elements: string[] };

    for (const tagName of manifest.elements) {
      expect(
        customElements.get(tagName),
        `missing custom element ${tagName}`,
      ).toBeDefined();
    }

    expect(typeof mod.setStrataTheme).toBe("function");
    mod.setStrataTheme("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(mod.getStrataTheme()).toBe("dark");
    mod.setStrataTheme("light");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");

    // Verify all bundled Carbon icons are loaded in iconify-icon without network
    const carbonJson = JSON.parse(
      fs.readFileSync(
        path.join(repoRoot, "packages/components/src/carbon-icons.json"),
        "utf8",
      ),
    ) as { icons: Record<string, unknown> };

    const iconifyCtor = customElements.get("iconify-icon") as unknown as {
      iconLoaded?: (name: string) => boolean;
      getIcon?: (name: string) => unknown;
    };
    expect(iconifyCtor).toBeDefined();

    for (const iconName of Object.keys(carbonJson.icons)) {
      const fullName = `carbon:${iconName}`;
      expect(
        iconifyCtor.iconLoaded?.(fullName),
        `icon ${fullName} not loaded offline`,
      ).toBe(true);
      expect(iconifyCtor.getIcon?.(fullName)).toBeTruthy();
    }

    // Verify additional consumer icons can be registered offline via addIcon
    expect(
      mod.addIcon("carbon:custom-aspnet-test", {
        body: '<path fill="currentColor" d="M0 0h32v32H0z"/>',
        width: 32,
        height: 32,
      }),
    ).toBe(true);
    expect(iconifyCtor.iconLoaded?.("carbon:custom-aspnet-test")).toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
  it("registers the complete wiki profile including the theme toggle without media elements", async () => {
    const bundleUrl = pathToFileURL(path.join(distDir, "strata-wiki.js")).href;
    const mod = (await import(bundleUrl)) as {
      STRATA_WIKI_TAGS: readonly string[];
      STRATA_COMPONENT_PROFILES: Record<string, string>;
    };

    const manifest = JSON.parse(
      fs.readFileSync(path.join(distDir, "manifest.json"), "utf8"),
    ) as { profiles: { wiki: { elements: string[] } }; elements: string[] };

    expect(customElements.get("strata-theme-toggle")).toBeDefined();
    expect(mod.STRATA_WIKI_TAGS).toContain("strata-theme-toggle");
    expect(manifest.profiles.wiki.elements).toContain("strata-theme-toggle");

    for (const tagName of manifest.profiles.wiki.elements) {
      expect(
        customElements.get(tagName),
        `missing wiki custom element ${tagName}`,
      ).toBeDefined();
    }

    const mediaElements = manifest.elements.filter(
      (tagName) => !manifest.profiles.wiki.elements.includes(tagName),
    );
    expect(mediaElements.length).toBeGreaterThan(0);
    for (const tagName of mediaElements) {
      expect(
        customElements.get(tagName),
        `media element registered by wiki bundle: ${tagName}`,
      ).toBeUndefined();
    }
  });

});
