import { test, expect } from "@playwright/test";

test.describe("Card catalog page — no empty previews", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/#/card", { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".preview-stage", {
      state: "visible",
      timeout: 30000,
    });
    await page.waitForTimeout(500);
  });

  test("main preview shows a complete card (not empty)", async ({ page }) => {
    const preview = page.locator(".preview-stage");
    await expect(preview).toBeVisible();
    const card = preview.locator("strata-card").first();
    await expect(card).toBeVisible();
    await expect(card.locator("h3")).toBeVisible();
    await expect(card.locator("strata-badge")).toBeVisible();
    await expect(card.locator("strata-button")).toHaveCount(2);
    await expect(card.locator('[slot="media"]')).toBeVisible();
    await expect(card.locator('[slot="footer"]')).toBeVisible();
    await expect(card.locator('[slot="actions"]')).toBeVisible();
    const text = await card.textContent();
    expect(text.length).toBeGreaterThan(20);
    expect(text).toContain("Regularización");
  });

  test("móvil/desktop: tarjetas no vacías y sin scroll horizontal", async ({
    page,
  }) => {
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(300);
      const preview = page.locator(".preview-stage");
      await expect(preview).toBeVisible();
      const card = preview.locator("strata-card").first();
      await expect(card).toBeVisible();
      const text = await card.textContent();
      expect(text.length).toBeGreaterThan(10);
      const scrollWidth = await page.evaluate(() => document.body.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(width + 2);
    }
  });

  test("claro y oscuro: tarjetas renderizan completo", async ({ page }) => {
    // Claro (por defecto)
    await expect(page.locator("strata-card").first()).toBeVisible();
    const lightText = await page.locator("strata-card").first().textContent();
    expect(lightText.length).toBeGreaterThan(10);

    // Oscuro
    await page.locator("strata-viewer-settings .vs-toggle").click();
    await page
      .locator(".vs-panel")
      .getByRole("combobox", { name: /^Theme/ })
      .click();
    await page.getByRole("option", { name: "dark", exact: true }).click();
    await page.waitForTimeout(400);

    await expect(page.locator("strata-card").first()).toBeVisible();
    const darkText = await page.locator("strata-card").first().textContent();
    expect(darkText.length).toBeGreaterThan(10);
    const card = page.locator(".preview-stage > strata-card");
    await expect(card.locator("strata-badge").first()).toBeVisible();
    await expect(card.locator("strata-button")).toHaveCount(2);
  });
});
