// Verifies what would actually reach npm: packs every public package,
// checks the tarball contents, runs publint / attw, then installs the
// tarballs in a clean project and resolves every export.
import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  existsSync,
  mkdirSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const PUBLIC = ["tokens", "core", "components", "prose"];
const out = mkdtempSync(join(tmpdir(), "strata-pack-"));
const run = (cmd, args, opts = {}) =>
  execFileSync(cmd, args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
    ...opts,
  });
const errors = [];
const fail = (m) => errors.push(m);

const tarballs = {};
for (const name of PUBLIC) {
  const dir = join(root, "packages", name);
  const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const parsed = JSON.parse(
    run("pnpm", ["pack", "--json", "--pack-destination", out], { cwd: dir }),
  );
  const info = Array.isArray(parsed) ? parsed[0] : parsed;
  tarballs[pkg.name] = info.filename;
  const files = new Set(info.files.map((f) => f.path));
  for (const required of ["package.json", "LICENSE", "README.md"]) {
    if (!files.has(required))
      fail(`${pkg.name}: tarball is missing ${required}`);
  }
  if (
    !files.size ||
    [...files].every((f) => !f.startsWith("dist/") && f !== "prose.css")
  ) {
    fail(`${pkg.name}: tarball has no build output (did you run pnpm build?)`);
  }
  if (!pkg.license) fail(`${pkg.name}: missing license field`);
  if (pkg.publishConfig?.access !== "public")
    fail(`${pkg.name}: publishConfig.access must be public`);
  // every exports target must exist in the tarball
  const targets = [];
  const walk = (v) =>
    typeof v === "string"
      ? targets.push(v)
      : v && Object.values(v).forEach(walk);
  walk(pkg.exports);
  for (const t of targets)
    if (!files.has(t.replace(/^\.\//, "")))
      fail(`${pkg.name}: export target ${t} is not in the tarball`);
}

// publint + attw on the packed tarballs
for (const [name, file] of Object.entries(tarballs)) {
  try {
    run("pnpm", ["exec", "publint", "run", file, "--strict"], { cwd: root });
  } catch {
    fail(`${name}: publint reported problems`);
  }
  if (
    name === "@strata-design-system/components" ||
    name === "@strata-design-system/core" ||
    name === "@strata-design-system/tokens"
  ) {
    try {
      run(
        "pnpm",
        ["exec", "attw", file, "--profile", "esm-only", "--entrypoints", "."],
        { cwd: root },
      );
    } catch {
      fail(`${name}: are-the-types-wrong reported problems`);
    }
  }
}

// clean-install smoke test
const proj = join(out, "consumer");
mkdirSync(proj);
writeFileSync(
  join(proj, "package.json"),
  JSON.stringify({ name: "consumer", private: true, type: "module" }),
);
const lit = JSON.parse(
  readFileSync(join(root, "packages/components/package.json"), "utf8"),
).peerDependencies.lit;
run(
  "npm",
  [
    "install",
    "--no-audit",
    "--no-fund",
    `lit@${lit}`,
    ...Object.values(tarballs),
  ],
  { cwd: proj },
);
const probe = `
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const specs = [
  "@strata-design-system/tokens/styles.css", "@strata-design-system/tokens/tokens.json", "@strata-design-system/tokens/fonts.css",
  "@strata-design-system/components/styles.css", "@strata-design-system/prose/prose.css",
];
for (const s of specs) require.resolve(s);
await import("@strata-design-system/tokens");
await import("@strata-design-system/core");
console.log("resolved " + specs.length + " subpaths");
`;
writeFileSync(join(proj, "probe.mjs"), probe);
try {
  run("node", ["probe.mjs"], { cwd: proj });
} catch {
  fail("consumer smoke test failed to resolve package exports");
}
if (
  !existsSync(
    join(
      proj,
      "node_modules/@strata-design-system/components/dist/strata-components.es.js",
    ),
  )
) {
  fail(
    "@strata-design-system/components dist entry missing after clean install",
  );
}

if (errors.length) {
  console.error(
    "\nPackage verification failed:\n" +
      errors.map((e) => `  - ${e}`).join("\n"),
  );
  process.exit(1);
}
console.log(
  "Package verification passed for: " +
    PUBLIC.map((n) => `@strata-design-system/${n}`).join(", "),
);
