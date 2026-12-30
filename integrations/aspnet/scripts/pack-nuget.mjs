#!/usr/bin/env node
/**
 * scripts/pack-nuget.mjs
 *
 * Builds the STRATA web asset bundle, copies the 5 web assets into the
 * Razor Class Library's wwwroot/, validates sha256 against manifest.json,
 * and runs `dotnet pack` to produce the .nupkg.
 *
 * Usage:
 *   node scripts/pack-nuget.mjs            # via pnpm pack:nuget at repo root
 *
 * Output: integrations/aspnet/nuget/artifacts/<PackageId>.<version>.nupkg
 *
 * Version is taken from manifest.json strataVersion — single source of truth.
 */
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const pkgRoot = path.resolve(here, "..");
const nugetDir = path.join(pkgRoot, "nuget");
const artifactsDir = path.join(nugetDir, "artifacts");
const distDir = path.join(pkgRoot, "dist", "strata-web");
const wwwrootDir = path.join(nugetDir, "wwwroot");
const buildScript = path.join(pkgRoot, "scripts", "build.mjs");

// Step 1: build the adapter bundle
console.log("Building @strata/integration-aspnet bundle...");
execFileSync(process.execPath, [buildScript], { stdio: "inherit" });

// Step 2: read manifest and validate files exist
const manifestPath = path.join(distDir, "manifest.json");
if (!fs.existsSync(manifestPath)) {
  console.error("manifest.json not found after build — aborting.");
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

console.log(
  `Validating sha256 for ${manifest.files.length} files against manifest...`,
);
for (const entry of manifest.files) {
  const filePath = path.join(distDir, entry.path);
  if (!fs.existsSync(filePath)) {
    console.error(`Missing artifact: ${entry.path}`);
    process.exit(1);
  }
  const buf = fs.readFileSync(filePath);
  const actual = crypto.createHash("sha256").update(buf).digest("hex");
  if (actual !== entry.sha256) {
    console.error(
      `sha256 mismatch for ${entry.path}:\n  expected ${entry.sha256}\n  actual   ${actual}`,
    );
    process.exit(1);
  }
  if (buf.byteLength !== entry.bytes) {
    console.error(
      `byte size mismatch for ${entry.path}: expected ${entry.bytes}, got ${buf.byteLength}`,
    );
    process.exit(1);
  }
}
console.log("All sha256 hashes verified.");

// Step 3: copy all manifest assets plus manifest.json into nuget/wwwroot/
// wwwroot is gitignored; it is populated fresh on every pack run.
fs.rmSync(wwwrootDir, { recursive: true, force: true });
fs.mkdirSync(wwwrootDir, { recursive: true });

const assetsToCopy = manifest.files
  .map((f) => f.path)
  .concat(["manifest.json"]);
for (const name of assetsToCopy) {
  fs.copyFileSync(path.join(distDir, name), path.join(wwwrootDir, name));
}
console.log(`Copied ${assetsToCopy.length} files to nuget/wwwroot/`);

// Step 4: ensure artifacts dir exists
fs.mkdirSync(artifactsDir, { recursive: true });

// Step 5: dotnet pack — version from manifest (single source of truth)
const version = manifest.strataVersion;
const csproj = path.join(nugetDir, "StrataDesignSystem.Web.csproj");
console.log(`Running dotnet pack (version ${version})...`);

execFileSync(
  "dotnet",
  [
    "pack",
    csproj,
    "--configuration",
    "Release",
    `--output`,
    artifactsDir,
    `-p:Version=${version}`,
  ],
  { stdio: "inherit" },
);

// Step 6: verify the .nupkg was produced and inspect its packaged assets.
const nupkg = path.join(
  artifactsDir,
  `StrataDesignSystem.Web.${version}.nupkg`,
);
if (!fs.existsSync(nupkg)) {
  console.error(`Expected .nupkg not found: ${nupkg}`);
  process.exit(1);
}

// A NuGet package is a ZIP archive. Inspect its entries so a successful
// dotnet pack cannot silently omit Static Web Assets or target assemblies.
const listCommand = process.platform === "win32" ? "tar" : "unzip";
const listArgs = process.platform === "win32" ? ["-tf", nupkg] : ["-Z1", nupkg];
let packageEntries;
try {
  packageEntries = execFileSync(listCommand, listArgs, { encoding: "utf8" })
    .split(/\r?\n/)
    .filter(Boolean);
} catch (error) {
  console.error(
    `Could not inspect NuGet archive. Ensure ${listCommand} is available: ${error instanceof Error ? error.message : String(error)}`,
  );
  process.exit(1);
}
// Razor Class Library static web assets are packed under staticwebassets/
// (not wwwroot/) and mapped to /_content/<PackageId>/ by the generated
// build/Microsoft.AspNetCore.StaticWebAssets.props — verify both.
const requiredPackageEntries = [
  "staticwebassets/strata.css",
  "staticwebassets/strata-fonts.css",
  "staticwebassets/strata.js",
  "staticwebassets/strata-wiki.js",
  "staticwebassets/manifest.json",
  "build/Microsoft.AspNetCore.StaticWebAssets.props",
  "lib/net10.0/StrataDesignSystem.Web.dll",
  "lib/net8.0/StrataDesignSystem.Web.dll",
];
for (const entry of requiredPackageEntries) {
  if (
    !packageEntries.some((item) => item === entry || item.endsWith(`/${entry}`))
  ) {
    console.error(`Required NuGet package entry missing: ${entry}`);
    process.exit(1);
  }
}

// The props file is what actually serves the assets at
// /_content/StrataDesignSystem.Web/ — a package without it would 404.
const propsEntry = packageEntries.find((item) =>
  item.endsWith("/build/Microsoft.AspNetCore.StaticWebAssets.props"),
);
if (propsEntry) {
  const props = execFileSync(
    listCommand === "tar" ? "tar" : "unzip",
    listCommand === "tar"
      ? ["-xOf", nupkg, propsEntry]
      : ["-p", nupkg, propsEntry],
    { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 },
  );
  if (!props.includes("_content/StrataDesignSystem.Web")) {
    console.error(
      "StaticWebAssets props does not map assets to /_content/StrataDesignSystem.Web/",
    );
    process.exit(1);
  }
}

const { size } = fs.statSync(nupkg);
console.log(
  `\n✓ ${path.relative(process.cwd(), nupkg)} (${(size / 1024).toFixed(1)} kB)`,
);
