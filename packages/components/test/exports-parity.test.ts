import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Every `exports` entry in package.json pairs a `types` file with a runtime
 * file. The type surface is generated from one src module and the runtime
 * bundle from another, so a name can be declared in the .d.ts yet missing at
 * runtime (this happened with installStrataDirtyGuard/strataDirtyGuardMessage).
 *
 * This test maps each exports entry to the src modules that feed its types and
 * runtime outputs and asserts both expose the same export names.
 */

const pkg = JSON.parse(
  readFileSync(resolve(__dirname, "../package.json"), "utf8"),
) as { exports: Record<string, unknown> };

// exports subpath -> [src module behind `types`, src module behind `import`]
const SRC_ENTRIES: Record<string, [string, string]> = {
  ".": ["index.ts", "main.ts"],
  "./wiki": ["wiki.ts", "wiki.ts"],
  "./media": ["media.ts", "media.ts"],
  "./catalog": ["catalog.ts", "catalog.ts"],
  "./extras/tile": ["extras/tile.ts", "extras/tile.ts"],
  "./extras/theme-toggle": ["extras/theme-toggle.ts", "extras/theme-toggle.ts"],
  "./extras/viewer-settings": [
    "extras/viewer-settings.ts",
    "extras/viewer-settings.ts",
  ],
  "./extras/logo": ["extras/logo.ts", "extras/logo.ts"],
  "./extras/grille": ["extras/grille.ts", "extras/grille.ts"],
  "./extras/carousel": ["extras/carousel.ts", "extras/carousel.ts"],
  "./extras/slideshow": ["extras/slideshow.ts", "extras/slideshow.ts"],
  "./extras/card": ["extras/card.ts", "extras/card.ts"],
  "./extras/sticky": ["extras/sticky.ts", "extras/sticky.ts"],
  "./extras/ticker": ["extras/ticker.ts", "extras/ticker.ts"],
  "./extras/ranked-list": ["extras/ranked-list.ts", "extras/ranked-list.ts"],
  "./extras/gallery": ["extras/gallery.ts", "extras/gallery.ts"],
};

const exportNames = async (file: string) =>
  Object.keys(await import(`../src/${file}`)).sort();

describe("package exports parity", () => {
  it("every exports entry maps to known src modules", () => {
    for (const key of Object.keys(pkg.exports)) {
      if (key === "./styles.css") continue; // CSS-only entry, no JS exports
      expect(SRC_ENTRIES[key], `unmapped exports entry ${key}`).toBeDefined();
    }
    expect(Object.keys(SRC_ENTRIES).sort()).toEqual(
      Object.keys(pkg.exports)
        .filter((k) => k !== "./styles.css")
        .sort(),
    );
  });

  for (const [entry, [typesSrc, runtimeSrc]] of Object.entries(SRC_ENTRIES)) {
    it(`${entry}: types surface matches runtime exports`, async () => {
      const typesNames = await exportNames(typesSrc);
      const runtimeNames = await exportNames(runtimeSrc);
      expect(runtimeNames).toEqual(typesNames);
    });
  }
});
