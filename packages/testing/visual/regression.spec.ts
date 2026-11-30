import { test, expect } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

test.beforeEach(async ({ page }) => {
  await stubRemoteFonts(page);
});

test.describe("STRATA responsive layout", () => {
  test("catalog canvas remains usable at mobile width", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(
      page.getByRole("navigation", { name: "Component navigation" }),
    ).toBeVisible();
    await expect(page.locator(".preview-stage strata-button")).toBeVisible();
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 390);
  });

  test("Quick view lists every story and selects into the shared preview", async ({
    page,
  }) => {
    await page.goto("/#/button");
    const gallery = page.locator(".quick-view-gallery");
    await expect(gallery).toBeVisible();
    const cards = gallery.locator(".quick-view-card");
    const count = await cards.count();
    const label = await gallery
      .locator(".quick-view-gallery-count")
      .textContent();
    expect(count).toBe(Number(label?.match(/\d+/)?.[0]));
    expect(count).toBeGreaterThan(1);
    const first = cards.first();
    await expect(first).toHaveAttribute("aria-pressed", "false");
    await first.click();
    await expect(first).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".preview-stage > strata-button")).toBeAttached();
  });

  // Quick view click works from a neutral starting component, and the shared
  // preview remounts when switching components via hash.
  for (const [fromId, toId] of [
    ["button", "card"],
    ["card", "grille"],
    ["avatar", "overlay"],
  ]) {
    test(`Quick view selection switches the shared preview from ${fromId} to ${toId}`, async ({
      page,
    }) => {
      test.setTimeout(60_000);
      await page.goto(`/#/${fromId}`);
      await page.waitForTimeout(300);
      const cards = page.locator(".quick-view-card");
      await expect(cards.first()).toBeVisible();
      const target = cards.nth(Math.min(1, (await cards.count()) - 1));
      await target.click();
      await expect(target).toHaveAttribute("aria-pressed", "true");
      await expect(
        page.locator(`.preview-stage > strata-${fromId}`),
      ).toBeAttached();

      await page.evaluate((hash) => (location.hash = hash), `#/${toId}`);
      await page.waitForTimeout(300);
      await expect(
        page.locator(`.preview-stage > strata-${toId}`),
      ).toBeAttached();
    });
  }


  test("card media placement and aspect ratio hold across desktop and mobile widths", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/#/card");
    await page.getByRole("button", { name: "Open Playground" }).click();

    const card = page.locator(".preview-stage > strata-card .strata-card");
    const container = card.locator(".strata-card__container");
    const figure = card.locator("figure");
    const align = page.getByLabel("Media align", { exact: true });
    const width = page.getByLabel("Media width", { exact: true });
    const ratio = page.getByLabel("Aspect ratio", { exact: true });

    await expect(figure).toBeVisible();
    await expect(figure).toHaveClass(/strata-card__figure--ratio-monitor/);

    await align.selectOption("right");
    await width.selectOption("is-one-third");
    await ratio.selectOption("video");
    await expect(container).toHaveClass(/strata-card__container--responsive-row-reverse/);
    await expect(figure).toHaveClass(/strata-card__figure--one-third/);
    await expect(figure).toHaveClass(/strata-card__figure--ratio-video/);
    await expect
      .poll(() => container.evaluate((el) => getComputedStyle(el).flexDirection))
      .toBe("row-reverse");

    await align.selectOption("bottom");
    await expect(container).toHaveClass(/strata-card__container--column-reverse/);
    await expect
      .poll(() => container.evaluate((el) => getComputedStyle(el).flexDirection))
      .toBe("column-reverse");

    await align.selectOption("left");
    await width.selectOption("is-full");
    await expect(container).toHaveClass(/strata-card__container--column/);
    await expect(figure).toHaveClass(/strata-card__figure--full/);

    await page.setViewportSize({ width: 390, height: 844 });
    await width.selectOption("is-one-quarter");
    await expect(container).toHaveClass(/strata-card__container--responsive-row/);
    await expect
      .poll(() => container.evaluate((el) => getComputedStyle(el).flexDirection))
      .toBe("column");

    await page.getByLabel("Inline on mobile", { exact: true }).check();
    await expect
      .poll(() => container.evaluate((el) => getComputedStyle(el).flexDirection))
      .toBe("row");
  });

  test("modal preview mounts its overlay content", async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto("/#/modal");
    await page.locator(".preview-stage > .preview-launch").click();
    await page.waitForTimeout(300);
    // Modal renders its dialog content inside the shared preview stage.
    await expect(page.locator(".preview-stage > strata-modal")).toBeAttached();
    await expect(
      page.locator(".preview-stage > strata-modal [role=dialog]"),
    ).toBeAttached();
  });

  test("overlay preview mounts its content", async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto("/#/overlay");
    await page.waitForTimeout(300);
    await expect(
      page.locator(".preview-stage > strata-overlay"),
    ).toBeAttached();
    await expect(
      page.locator(".preview-stage > strata-overlay .strata-overlay"),
    ).toBeAttached();
  });

  test("Quick view first card keeps the shared preview for grille", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await page.goto("/#/grille");
    await page.locator(".quick-view-card").first().click();
    await expect(
      page.locator(".preview-stage strata-grille article").first(),
    ).toBeAttached();
  });

  test("Playground collapse handle remains visible and aligned at 320px", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto("/#/button");
    await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 320);
    const handle = page.locator(".edge-handle");
    await handle.click();
    const panel = page.locator(".playground-popover");
    await expect(panel).toBeVisible();
    await expect(handle).toBeVisible();
    const panelBox = await panel.boundingBox();
    const handleBox = await handle.boundingBox();
    expect(panelBox).not.toBeNull();
    expect(handleBox).not.toBeNull();
    expect(handleBox!.x).toBeGreaterThanOrEqual(0);
    expect(handleBox!.x).toBeLessThanOrEqual(panelBox!.x);
    expect(handleBox!.x + handleBox!.width).toBeGreaterThan(panelBox!.x);
  });

  test("catalog retains the workspace at desktop width", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await expect(page.locator(".sidebar")).toBeVisible();
    await page.getByRole("button", { name: "Open Playground" }).click();
    await expect(
      page.locator(".playground-popover .controls-panel"),
    ).toBeVisible();
    await expect(page.locator(".preview-block")).toBeVisible();
  });
});
