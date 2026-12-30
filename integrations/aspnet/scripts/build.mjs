#!/usr/bin/env node
/**
 * Builds the deterministic static web asset bundle for ASP.NET Core hosts:
 *   dist/strata-web/
 *     - strata.css
 *     - strata-fonts.css
 *     - strata.js
 *     - manifest.json
 *
 * Consumes @strata-design-system/{tokens,core,components,prose} directly from
 * workspace builds — never duplicates token or prose definitions by hand.
 */
import crypto from "node:crypto";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build as viteBuild } from "vite";

const here = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(here, "..");
const repoRoot = path.resolve(pkgRoot, "../..");
const outDir = path.join(pkgRoot, "dist", "strata-web");

const tokensCssPath = path.join(repoRoot, "packages/tokens/dist/styles.css");
const tokensFontsCssPath = path.join(
  repoRoot,
  "packages/tokens/dist/fonts.css",
);
const tokensJsonPath = path.join(repoRoot, "packages/tokens/src/tokens.json");
const componentsMainCssPath = path.join(
  repoRoot,
  "packages/components/src/main.css",
);
const componentsEntryJsPath = path.join(
  repoRoot,
  "packages/components/dist/strata-components.es.js",
);
const componentsPkgJsonPath = path.join(
  repoRoot,
  "packages/components/package.json",
);
const componentCatalogPath = path.join(
  repoRoot,
  "packages/components/src/elements/ComponentCatalog.ts",
);
const proseCssPath = path.join(repoRoot, "packages/prose/prose.css");
const antiFoucCssPath = path.join(pkgRoot, "src/anti-fouc.css");
const entryTsPath = path.join(pkgRoot, "src/entry.ts");
const wikiEntryTsPath = path.join(pkgRoot, "src/wiki-entry.ts");
const componentsWikiDistPath = path.join(
  repoRoot,
  "packages/components/dist/strata-wiki.es.js",
);

for (const required of [
  tokensCssPath,
  tokensFontsCssPath,
  tokensJsonPath,
  componentsMainCssPath,
  componentsEntryJsPath,
  componentsPkgJsonPath,
  componentCatalogPath,
  proseCssPath,
  antiFoucCssPath,
  entryTsPath,
  wikiEntryTsPath,
  componentsWikiDistPath,
]) {
  if (!fs.existsSync(required)) {
    console.error(
      `Missing ${path.relative(repoRoot, required)}. Build workspace packages first.`,
    );
    process.exit(1);
  }
}

function inlineLocalCssImports(filePath, seen = new Set()) {
  const abs = path.resolve(filePath);
  if (seen.has(abs)) return "";
  seen.add(abs);
  const dir = path.dirname(abs);
  const raw = fs.readFileSync(abs, "utf8");
  return raw.replace(
    /^\s*@import\s+["']([^"']+)["']\s*;\s*$/gm,
    (match, specifier) => {
      if (/^(?:https?:)?\/\//i.test(specifier)) {
        throw new Error(
          `External @import is forbidden in strata.css: ${match}`,
        );
      }
      return inlineLocalCssImports(path.resolve(dir, specifier), seen);
    },
  );
}

function readGitSha() {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], {
      cwd: repoRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return null;
  }
}

function readCatalogElements() {
  const source = fs.readFileSync(componentCatalogPath, "utf8");
  const match = source.match(
    /STRATA_COMPONENT_CATALOG\s*=\s*\[([\s\S]*?)\]\s*as\s+const/,
  );
  if (!match) {
    throw new Error("Could not parse STRATA_COMPONENT_CATALOG");
  }
  const names = [...match[1].matchAll(/"([a-z0-9-]+)"/g)].map(
    (m) => `strata-${m[1]}`,
  );
  return names.sort();
}

function readProfileElements(profile) {
  const source = fs.readFileSync(componentCatalogPath, "utf8");
  const match = source.match(
    /STRATA_COMPONENT_PROFILES[^=]*=\s*\{([\s\S]*?)\}\s*;/,
  );
  if (!match) {
    throw new Error("Could not parse STRATA_COMPONENT_PROFILES");
  }
  const names = [
    ...match[1].matchAll(
      /(?:"([a-z0-9-]+)"|([a-zA-Z][\w-]*))\s*:\s*"(wiki|media|extra)"/g,
    ),
  ]
    .filter((m) => m[3] === profile)
    .map((m) => `strata-${m[1] ?? m[2]}`);
  return names.sort();
}

const kebab = (key) =>
  key
    .replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)
    .replace(/([a-z])(\d)/g, "$1-$2");

// 1. Prepare clean output directory
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

// 2. Build strata.css: tokens + components + prose + anti-FOUC (no external @import)
const tokensCss = fs.readFileSync(tokensCssPath, "utf8").trimEnd();
const componentsCss = inlineLocalCssImports(componentsMainCssPath).trimEnd();
const proseCss = fs.readFileSync(proseCssPath, "utf8").trimEnd();
const antiFoucCss = fs.readFileSync(antiFoucCssPath, "utf8").trimEnd();

const strataCss = [
  "/* === @strata-design-system/tokens === */",
  tokensCss,
  "/* === @strata-design-system/components === */",
  componentsCss,
  "/* === @strata-design-system/prose === */",
  proseCss,
  "/* === @strata/integration-aspnet anti-FOUC (:not(:defined)) === */",
  antiFoucCss,
  "",
].join("\n\n");

if (/^\s*@import\b/m.test(strataCss)) {
  throw new Error("strata.css must not contain any @import directives");
}

fs.writeFileSync(path.join(outDir, "strata.css"), strataCss, "utf8");

// 3. Build strata-fonts.css: Google Fonts @import + font family custom properties
const fontsImportCss = fs.readFileSync(tokensFontsCssPath, "utf8").trimEnd();
const tokensJson = JSON.parse(fs.readFileSync(tokensJsonPath, "utf8"));
const fontVars = Object.entries(tokensJson.font ?? {})
  .map(([key, value]) => `  --strata-font-${kebab(key)}: ${value};`)
  .join("\n");
const strataFontsCss = `${fontsImportCss}\n\n:root {\n${fontVars}\n}\n`;
fs.writeFileSync(path.join(outDir, "strata-fonts.css"), strataFontsCss, "utf8");

// 4. Build self-contained strata.js via Vite (Rollup + esbuild, production mode)
await viteBuild({
  configFile: false,
  logLevel: "silent",
  mode: "production",
  resolve: {
    conditions: ["browser", "module", "import", "default"],
  },
  define: {
    "process.env.NODE_ENV": '"production"',
  },
  build: {
    target: "es2021",
    outDir,
    emptyOutDir: false,
    minify: "esbuild",
    sourcemap: false,
    lib: {
      entry: entryTsPath,
      name: "StrataWeb",
      fileName: () => "strata.js",
      formats: ["es"],
    },
    rollupOptions: {
      external: [],
      output: {
        inlineDynamicImports: true,
        entryFileNames: "strata.js",
      },
    },
  },
});

// 4b. Build self-contained strata-wiki.js — the ADR-0002 wiki profile bundle
// (knowledge/navigation/forms/review/provenance/prose/dashboard primitives;
// media-collection components are excluded).
await viteBuild({
  configFile: false,
  logLevel: "silent",
  mode: "production",
  resolve: {
    conditions: ["browser", "module", "import", "default"],
  },
  define: {
    "process.env.NODE_ENV": '"production"',
  },
  build: {
    target: "es2021",
    outDir,
    emptyOutDir: false,
    minify: "esbuild",
    sourcemap: false,
    lib: {
      entry: wikiEntryTsPath,
      name: "StrataWebWiki",
      fileName: () => "strata-wiki.js",
      formats: ["es"],
    },
    rollupOptions: {
      external: [],
      output: {
        inlineDynamicImports: true,
        entryFileNames: "strata-wiki.js",
      },
    },
  },
});

// 5. Generate manifest.json (excludes itself from `files`)
const componentsPkg = JSON.parse(
  fs.readFileSync(componentsPkgJsonPath, "utf8"),
);
const assetFiles = [
  "strata-fonts.css",
  "strata.css",
  "strata.js",
  "strata-wiki.js",
];
const fileEntries = assetFiles.map((relPath) => {
  const buf = fs.readFileSync(path.join(outDir, relPath));
  const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
  return {
    path: relPath,
    sha256,
    bytes: buf.byteLength,
  };
});

const manifest = {
  name: "strata-web",
  strataVersion: componentsPkg.version,
  gitSha: readGitSha(),
  generatedAt: new Date().toISOString(),
  files: fileEntries,
  elements: readCatalogElements(),
  profiles: {
    wiki: {
      file: "strata-wiki.js",
      elements: readProfileElements("wiki"),
    },
    media: {
      file: null,
      elements: readProfileElements("media"),
    },
    extra: {
      file: null,
      elements: readProfileElements("extra"),
    },
  },
  fonts: {
    provider: "google-fonts",
    hosts: ["fonts.googleapis.com", "fonts.gstatic.com"],
  },
};

fs.writeFileSync(
  path.join(outDir, "manifest.json"),
  JSON.stringify(manifest, null, 2) + "\n",
  "utf8",
);

// 6. Size budget: gzip is what consumers actually pay on the wire. Budgets
//    carry ~10% headroom over the measured baseline (see README); the build
//    fails when a bundle grows past its cap.
const sizeBudgets = {
  "strata.js": 170_000,
  "strata-wiki.js": 145_000,
};
let budgetFailed = false;
for (const [file, budget] of Object.entries(sizeBudgets)) {
  const gzipBytes = zlib.gzipSync(
    fs.readFileSync(path.join(outDir, file)),
  ).length;
  const status = gzipBytes <= budget ? "ok" : "OVER BUDGET";
  if (gzipBytes > budget) budgetFailed = true;
  console.log(`  ${file}: ${gzipBytes}B gzip (budget ${budget}B) ${status}`);
}

console.log(
  `built dist/strata-web (${fileEntries.map((f) => `${f.path}: ${f.bytes}B`).join(", ")})`,
);
if (budgetFailed) {
  console.error(
    "strata-web bundle exceeded its gzip size budget; profile or component weight regressed.",
  );
  process.exit(1);
}
