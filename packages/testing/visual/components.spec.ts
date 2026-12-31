import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { catalog } from "../../../apps/catalog/src/lib/componentRegistry.ts";
import { stubRemoteFonts } from "./font-stub";

const THEMES = ["light", "dark"] as const;

// Fragment components are exercised inside their required parent so axe
// sees a valid ARIA tree instead of a standalone excerpt.
const PARENT_FIXTURES: Record<string, string> = {
  tab: `<strata-tabs>
    <strata-tab slot="tabs">Overview</strata-tab>
    <strata-tab slot="tabs">Details</strata-tab>
    <strata-tab-panel slot="panels">Overview panel.</strata-tab-panel>
    <strata-tab-panel slot="panels">Details panel.</strata-tab-panel>
  </strata-tabs>`,
  "menu-item": `<strata-menu>
    <strata-menu-item label="Profile"></strata-menu-item>
    <strata-menu-item label="Settings"></strata-menu-item>
  </strata-menu>`,
  "list-item": `<strata-list>
    <strata-list-item title="First item" description="Supporting text."></strata-list-item>
    <strata-list-item title="Second item" description="Supporting text."></strata-list-item>
  </strata-list>`,
};

async function seedViewerPrefs(page: Page, surface: string) {
  await page.addInitScript((value) => {
    window.localStorage.setItem(
      "strata-catalog-viewer",
      JSON.stringify({
        version: 1,
        theme: "system",
        surface: value,
        viewport: "desktop",
        motion: "system",
      }),
    );
  }, surface);
}

async function openComponent(page: Page, entryId: string, surface: string) {
  await seedViewerPrefs(page, surface);
  await page.goto(`/#/${entryId}`, { waitUntil: "domcontentloaded" });
  const launcher = page.locator(".preview-stage > .preview-launch");
  if (await launcher.count()) await launcher.click();
  // Descendant (not child) selector: composition stories mount inside a
  // shadow-scope wrapper, and Playwright pierces open shadow roots.
  const preview = page.locator(`.preview-stage strata-${entryId}`).first();
  await expect(preview).toBeAttached();
  // Shadow-DOM CSS animations (e.g. strata-modal's 300ms transitions) are not
  // covered by Playwright's `animations: "disabled"`, so wait them out before
  // taking screenshots.
  await page.waitForTimeout(400);
}

test.describe("STRATA component axe coverage", () => {
  for (const theme of THEMES) {
    for (const entry of catalog) {
      test(`${entry.id} has no serious or critical violations (${theme})`, async ({
        page,
      }) => {
        await stubRemoteFonts(page);
        await seedViewerPrefs(page, theme);
        await page.goto(`/#/${entry.id}`, { waitUntil: "domcontentloaded" });

        const fixture = PARENT_FIXTURES[entry.id];
        if (fixture) {
          await page.locator(".preview-stage").evaluate((el, html) => {
            el.innerHTML = html;
          }, fixture);
          await page.waitForTimeout(200);
        } else {
          const launcher = page.locator(".preview-stage > .preview-launch");
          if (await launcher.count()) await launcher.click();
          const preview = page
            .locator(`.preview-stage strata-${entry.id}`)
            .first();
          await expect(preview).toBeAttached();
          await page.waitForTimeout(150);
        }

        const results = await new AxeBuilder({ page })
          .include(".preview-stage")
          .analyze();
        const violations = results.violations.filter(
          (violation) =>
            violation.impact === "critical" || violation.impact === "serious",
        );
        expect(
          violations.map(
            (violation) =>
              `${violation.id} (${violation.impact}): ${violation.help}`,
          ),
          `axe violations for ${entry.id} in ${theme} theme`,
        ).toHaveLength(0);
      });
    }
  }
});

test.describe("STRATA component screenshots", () => {
  for (const theme of THEMES) {
    for (const entry of catalog) {
      test(`${entry.id} preview can be captured (${theme})`, async ({
        page,
      }) => {
        await stubRemoteFonts(page);
        await openComponent(page, entry.id, theme);
        // Sparse previews (divider, skeleton, …) legitimately compress to
        // <1 kB PNGs and overlay-type hosts can have a 0×0 box, so byte size
        // and bounding box cannot prove rendering. Assert the previewed
        // element actually produced DOM (shadow or light) instead.
        const preview = page.locator(".preview-stage > *").last();
        await expect(preview).toBeAttached();
        const renderedLength = await preview.evaluate((el) => {
          const host = el as HTMLElement;
          const root = host.shadowRoot ?? host;
          return root.innerHTML.trim().length;
        });
        expect(renderedLength).toBeGreaterThan(0);
        const screenshot = await page
          .locator(".preview-stage")
          .screenshot({ animations: "disabled" });
        expect(screenshot.byteLength).toBeGreaterThan(200);
      });
    }
  }
});
