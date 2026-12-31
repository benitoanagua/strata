import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(here, "..");
const repoRoot = path.resolve(pkgRoot, "../..");
const buildScript = path.join(pkgRoot, "scripts/build.mjs");
const distDir = path.join(pkgRoot, "dist/strata-web");

function sha256(filePath: string): string {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function readCatalogElements(): string[] {
  const catalogPath = path.join(
    repoRoot,
    "packages/components/src/elements/ComponentCatalog.ts",
  );
  const src = fs.readFileSync(catalogPath, "utf8");
  const match = src.match(
    /STRATA_COMPONENT_CATALOG\s*=\s*\[([\s\S]*?)\]\s*as\s+const/,
  );
  if (!match) throw new Error("Failed to parse ComponentCatalog.ts");
  return [...match[1].matchAll(/"([a-z0-9-]+)"/g)]
    .map((m) => `strata-${m[1]}`)
    .sort();
}

describe("@strata/integration-aspnet artifact contract", () => {
  it("builds exact 5-file dist/strata-web output with valid manifest and matching sha256 hashes", () => {
    execFileSync(process.execPath, [buildScript], { stdio: "pipe" });

    const entries = fs.readdirSync(distDir).sort();
    expect(entries).toEqual([
      "manifest.json",
      "strata-fonts.css",
      "strata-wiki.js",
      "strata.css",
      "strata.js",
    ]);

    const manifest = JSON.parse(
      fs.readFileSync(path.join(distDir, "manifest.json"), "utf8"),
    );
    const componentsPkg = JSON.parse(
      fs.readFileSync(
        path.join(repoRoot, "packages/components/package.json"),
        "utf8",
      ),
    );

    expect(manifest.name).toBe("strata-web");
    expect(manifest.strataVersion).toBe(componentsPkg.version);
    expect(
      manifest.gitSha === null || typeof manifest.gitSha === "string",
    ).toBe(true);
    expect(Date.parse(manifest.generatedAt)).not.toBeNaN();
    expect(manifest.generatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T.*Z$/);

    expect(manifest.fonts).toEqual({
      provider: "google-fonts",
      hosts: ["fonts.googleapis.com", "fonts.gstatic.com"],
    });

    expect(manifest.files.map((f: { path: string }) => f.path).sort()).toEqual(
      ["strata-fonts.css", "strata.css", "strata.js", "strata-wiki.js"].sort(),
    );

    // Profile metadata: wiki bundle element list is a subset of the full
    // catalog and every listed element is a real catalog element.
    expect(manifest.profiles.wiki.file).toBe("strata-wiki.js");
    expect(manifest.profiles.media.file).toBeNull();
    expect(manifest.profiles.extra.file).toBeNull();
    expect(manifest.profiles.media.elements.length).toBeGreaterThan(0);
    expect(manifest.profiles.extra.elements.length).toBeGreaterThan(0);
    const allProfileElements = [
      ...manifest.profiles.wiki.elements,
      ...manifest.profiles.media.elements,
      ...manifest.profiles.extra.elements,
    ];
    expect([...allProfileElements].sort()).toEqual(
      [...manifest.elements].sort(),
    );
    expect(new Set(allProfileElements).size).toBe(allProfileElements.length);
    const catalogElements = new Set(manifest.elements);
    for (const el of manifest.profiles.wiki.elements) {
      expect(catalogElements.has(el)).toBe(true);
    }
    expect(manifest.profiles.wiki.elements.length).toBeLessThan(
      manifest.elements.length,
    );

    for (const fileEntry of manifest.files) {
      const full = path.join(distDir, fileEntry.path);
      expect(fileEntry.sha256).toBe(sha256(full));
      expect(fileEntry.bytes).toBe(fs.statSync(full).size);
      expect(fileEntry.bytes).toBeGreaterThan(0);
    }

    expect(manifest.elements).toEqual(readCatalogElements());
  });

  it("includes the theme toggle in the published wiki profile contract", () => {
    const catalogPath = path.join(
      repoRoot,
      "packages/components/src/elements/ComponentCatalog.ts",
    );
    const catalogSource = fs.readFileSync(catalogPath, "utf8");
    expect(catalogSource).toMatch(/"theme-toggle":\s*"wiki"/);

    const wikiEntry = fs.readFileSync(
      path.join(repoRoot, "packages/components/src/wiki.ts"),
      "utf8",
    );
    expect(wikiEntry).toContain("export { StrataThemeToggle }");
    expect(wikiEntry).toContain('"strata-theme-toggle"');

    const antiFouc = fs.readFileSync(
      path.join(pkgRoot, "src/anti-fouc.css"),
      "utf8",
    );
    expect(antiFouc).toContain("strata-theme-toggle:not(:defined)");

    const manifest = JSON.parse(
      fs.readFileSync(path.join(distDir, "manifest.json"), "utf8"),
    );
    expect(manifest.profiles.wiki.elements).toContain("strata-theme-toggle");
  });

  it("produces deterministic asset hashes across repeated builds", () => {
    execFileSync(process.execPath, [buildScript], { stdio: "pipe" });
    const first = JSON.parse(
      fs.readFileSync(path.join(distDir, "manifest.json"), "utf8"),
    );

    execFileSync(process.execPath, [buildScript], { stdio: "pipe" });
    const second = JSON.parse(
      fs.readFileSync(path.join(distDir, "manifest.json"), "utf8"),
    );

    expect(second.files).toEqual(first.files);
    expect(second.elements).toEqual(first.elements);
  });

  it("strata.css orders tokens -> components -> prose -> anti-FOUC with zero @import, raw colors outside tokens, or box-shadow other than none or a floating-layer shadow token", () => {
    const css = fs.readFileSync(path.join(distDir, "strata.css"), "utf8");

    expect(css).not.toMatch(/^\s*@import\b/m);

    const tokensIdx = css.indexOf("/* === @strata-design-system/tokens === */");
    const componentsIdx = css.indexOf(
      "/* === @strata-design-system/components === */",
    );
    const proseIdx = css.indexOf("/* === @strata-design-system/prose === */");
    const foucIdx = css.indexOf(
      "/* === @strata/integration-aspnet anti-FOUC (:not(:defined)) === */",
    );

    expect(tokensIdx).toBeGreaterThanOrEqual(0);
    expect(componentsIdx).toBeGreaterThan(tokensIdx);
    expect(proseIdx).toBeGreaterThan(componentsIdx);
    expect(foucIdx).toBeGreaterThan(proseIdx);

    // Design laws check (mirrors tooling/lint/design-rules.mjs)
    const afterTokens = css.slice(componentsIdx);
    const rawColor = /#[0-9a-fA-F]{3,8}\b|\brgb\(|\brgba\(|\bhsl\(|\bhsla\(/;
    expect(afterTokens).not.toMatch(rawColor);

    for (const match of css.matchAll(/box-shadow\s*:\s*([^;}]+)/g)) {
      expect(match[1].trim()).toMatch(
        /^(none|var\(--strata-shadow-(popover|modal)\))$/,
      );
    }

    // Anti-FOUC rules present
    expect(css).toContain(":not(:defined)");
    expect(css).toContain("strata-modal:not(:defined):not([open])");
  });

  it("strata-fonts.css contains only Google Fonts @import and --strata-font-* variables", () => {
    const fontsCss = fs.readFileSync(
      path.join(distDir, "strata-fonts.css"),
      "utf8",
    );
    expect(fontsCss).toContain("https://fonts.googleapis.com/");
    expect(fontsCss).toContain("--strata-font-serif:");
    expect(fontsCss).toContain("--strata-font-sans:");
    expect(fontsCss).toContain("--strata-font-mono:");
    expect(fontsCss).not.toContain("--strata-color-");
  });

  it("strata.js contains no bare module specifiers, no eval, no new Function, and uses adoptedStyleSheets", () => {
    const js = fs.readFileSync(path.join(distDir, "strata.js"), "utf8");

    // No static or dynamic bare imports
    expect(js).not.toMatch(/\bimport\s+[^;]*from\s*["'][^./]/);
    expect(js).not.toMatch(/\bimport\s*\(\s*["'][^./]/);

    // CSP strict: no eval or new Function
    expect(js).not.toMatch(/\beval\s*\(/);
    expect(js).not.toMatch(/\bnew\s+Function\b/);

    // Lit uses adoptedStyleSheets
    expect(js).toContain("adoptedStyleSheets");
  });

  it("strata-wiki.js registers only wiki-profile elements and excludes media components", () => {
    const wikiJs = fs.readFileSync(
      path.join(distDir, "strata-wiki.js"),
      "utf8",
    );
    const manifest = JSON.parse(
      fs.readFileSync(path.join(distDir, "manifest.json"), "utf8"),
    );

    // Same self-contained contract as strata.js.
    expect(wikiJs).not.toMatch(/\bimport\s+[^;]*from\s*["'][^./]/);
    expect(wikiJs).not.toMatch(/\beval\s*\(/);
    expect(wikiJs).not.toMatch(/\bnew\s+Function\b/);
    expect(wikiJs).toContain("adoptedStyleSheets");

    // Media-profile elements must not be defined in the wiki bundle.
    const mediaElements = manifest.elements.filter(
      (el: string) => !manifest.profiles.wiki.elements.includes(el),
    );
    expect(mediaElements.length).toBeGreaterThan(0);
    for (const el of mediaElements) {
      expect(wikiJs).not.toContain(`customElements.define("${el}"`);
      expect(wikiJs).not.toContain(`"${el}"`);
    }

    // Wiki elements must be present.
    for (const el of manifest.profiles.wiki.elements.slice(0, 10)) {
      expect(wikiJs).toContain(el);
    }
  });
});
