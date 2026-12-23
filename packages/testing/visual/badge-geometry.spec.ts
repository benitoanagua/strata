import { test, expect, type Page } from "@playwright/test";

/**
 * Capsule contract for strata-badge: every variant — default, semantic
 * tones, taxonomy hues, removable, interactive/pressed, filter and disabled —
 * renders the same fully-rounded capsule geometry, never a rectangle.
 */

const VARIANTS = [
  '<strata-badge label="Default"></strata-badge>',
  '<strata-badge tone="error" label="Error"></strata-badge>',
  '<strata-badge tone="warning" label="Warning"></strata-badge>',
  '<strata-badge tone="success" label="Success"></strata-badge>',
  '<strata-badge tone="info" label="Info"></strata-badge>',
  '<strata-badge hue="auto" label="Automático"></strata-badge>',
  '<strata-badge hue="red" label="Rojo"></strata-badge>',
  '<strata-badge hue="orange" label="Naranja"></strata-badge>',
  '<strata-badge hue="yellow" label="Amarillo"></strata-badge>',
  '<strata-badge hue="green" label="Verde"></strata-badge>',
  '<strata-badge hue="blue" label="Azul"></strata-badge>',
  '<strata-badge hue="indigo" label="Índigo"></strata-badge>',
  '<strata-badge hue="violet" label="Violeta"></strata-badge>',
  '<strata-badge removable label="Quitar"></strata-badge>',
  '<strata-badge interactive label="Toggle"></strata-badge>',
  '<strata-badge interactive pressed label="Activo"></strata-badge>',
  '<strata-badge variant="filter" interactive label="Arte"></strata-badge>',
  '<strata-badge disabled label="Inactivo"></strata-badge>',
].join("");

async function mountVariants(page: Page) {
  await page.goto("/#/badge", { waitUntil: "domcontentloaded" });
  await page.locator(".preview-stage").evaluate((stage, html) => {
    stage.innerHTML =
      '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px">' +
      html +
      "</div>";
  }, VARIANTS);
  const badges = page.locator(".preview-stage .strata-badge");
  await expect(badges).toHaveCount(VARIANTS.split("<strata-badge").length - 1);
  await page.waitForTimeout(300);
  return badges;
}

for (const theme of ["light", "dark"] as const) {
  test(`all badge variants render as capsules (${theme})`, async ({ page }) => {
    const badges = await mountVariants(page);
    await page.evaluate((t) => {
      document.documentElement.setAttribute("data-theme", t);
    }, theme);
    await page.waitForTimeout(100);

    const count = await badges.count();
    expect(count).toBeGreaterThanOrEqual(17);
    for (let i = 0; i < count; i++) {
      const badge = badges.nth(i);
      // The locator pierces shadow DOM, so `el` is already the inner
      // .strata-badge element (span/a/button depending on the variant).
      const metrics = await badge.evaluate((inner) => {
        const style = getComputedStyle(inner);
        const rect = inner.getBoundingClientRect();
        return {
          radius: style.borderTopLeftRadius,
          height: rect.height,
          width: rect.width,
        };
      });
      // Capsule: fully rounded ends, compact height, wider than tall.
      expect(metrics!.radius).toBe("50%");
      expect(metrics!.height).toBeLessThanOrEqual(30);
      expect(metrics!.width).toBeGreaterThan(metrics!.height);
    }
  });
}
