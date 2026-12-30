#!/usr/bin/env node
// Pixel-diffs the catalog rendered by two builds (e.g. a PR vs main).
//
// Usage:
//   node scripts/visual-diff.mjs <baseURL-A> <baseURL-B> [--out <dir>]
//
// Both servers must already be running (e.g. `vite preview` on two ports).
// Third-party requests (fonts, stock images, iconify) are aborted on both
// sides so the comparison is deterministic and offline-friendly. The repo
// keeps no baselines: screenshots and diff images are written to --out for
// CI artifact upload only.

import { chromium } from "@playwright/test";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [baseA, baseB, ...rest] = process.argv.slice(2);
const outFlag = rest.indexOf("--out");
const outDir = outFlag === -1 ? "visual-diff" : rest[outFlag + 1];

if (!baseA || !baseB) {
  console.error("usage: visual-diff.mjs <baseURL-A> <baseURL-B> [--out dir]");
  process.exit(2);
}

// Representative coverage: foundations, form controls, content components,
// overlays and the heaviest scenarios. Keep the list small — every entry is
// captured twice.
const ROUTES = [
  "/#/foundations",
  "/#/button",
  "/#/icon-button",
  "/#/text-field",
  "/#/select",
  "/#/checkbox",
  "/#/switch",
  "/#/slider",
  "/#/card",
  "/#/gallery",
  "/#/data-table",
  "/#/modal",
  "/#/scenario/forms",
  "/#/scenario/sortable-kanban",
];

const VIEWPORT = { width: 1280, height: 900 };
const LOCAL = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//;

async function shoot(browser, base, route) {
  const page = await browser.newPage({
    viewport: VIEWPORT,
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  try {
    // Playwright matches routes in reverse registration order: the local
    // allowlist must be registered last so it wins over the abort-all.
    await page.route(/.*/, (route) => route.abort());
    await page.route(LOCAL, (route) => route.continue());
    await page.goto(`${base}${route}`, {
      waitUntil: "domcontentloaded",
      timeout: 30_000,
    });
    // Let custom elements upgrade and first paint settle.
    await page.waitForTimeout(500);
    return await page.screenshot({ type: "png" });
  } finally {
    await page.close();
  }
}

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
let failures = 0;
const rows = [];

for (const route of ROUTES) {
  const name = route.replace(/^#\//, "").replaceAll("/", "_") || "home";
  try {
    const [imgA, imgB] = await Promise.all([
      shoot(browser, baseA, route),
      shoot(browser, baseB, route),
    ]);
    const pngA = PNG.sync.read(imgA);
    const pngB = PNG.sync.read(imgB);
    if (pngA.width !== pngB.width || pngA.height !== pngB.height) {
      rows.push({ route, diffPct: null, note: "size mismatch" });
      failures++;
      continue;
    }
    const diff = new PNG({ width: pngA.width, height: pngA.height });
    const changed = pixelmatch(
      pngA.data,
      pngB.data,
      diff.data,
      pngA.width,
      pngA.height,
      {
        threshold: 0.1,
        includeAA: false,
      },
    );
    const pct = (changed / (pngA.width * pngA.height)) * 100;
    writeFileSync(join(outDir, `${name}-A.png`), imgA);
    writeFileSync(join(outDir, `${name}-B.png`), imgB);
    writeFileSync(join(outDir, `${name}-diff.png`), PNG.sync.write(diff));
    rows.push({ route, diffPct: pct });
    console.log(`${pct.toFixed(3)}%  ${route}`);
  } catch (error) {
    rows.push({ route, diffPct: null, note: String(error).split("\n")[0] });
    failures++;
    console.log(`ERROR  ${route}  ${error.message.split("\n")[0]}`);
  }
}

await browser.close();

const report = [
  "# Visual diff — PR vs main",
  "",
  "| Route | Diff % |",
  "|---|---|",
  ...rows.map((r) =>
    r.diffPct === null
      ? `| ${r.route} | ⚠ ${r.note} |`
      : `| ${r.route} | ${r.diffPct.toFixed(3)} |`,
  ),
  "",
  "Diff images highlight changed pixels (magenta). Screenshots were taken",
  "with third-party requests aborted and reduced motion, 1280×900 light.",
].join("\n");
writeFileSync(join(outDir, "report.md"), report);
console.log(`\nReport written to ${outDir}/report.md`);

// Informational by default: UI changes legitimately alter pixels. Fail only
// on capture errors so infrastructure problems still break the job.
process.exit(failures > 0 ? 1 : 0);
