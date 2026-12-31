import { test, expect, type Page } from "@playwright/test";

/**
 * Popup contract for strata-select: the listbox must size to its longest
 * option so labels are never clipped, stay at least as wide as the trigger,
 * and remain inside the viewport at any width.
 */

const LONG_OPTIONS = [
  "Borrador",
  "Publicada tras dos rondas de revisión editorial y verificación de fuentes",
  "Archivada",
  "En verificación",
];

async function openSelect(page: Page) {
  await page.goto("/#/select", { waitUntil: "domcontentloaded" });
  const launcher = page.locator(".preview-stage > .preview-launch");
  if (await launcher.count()) await launcher.click();
  const select = page.locator(".preview-stage > strata-select");
  await expect(select).toBeAttached();
  await page.waitForTimeout(300);
  return select;
}

async function openPopup(page: Page, select: ReturnType<Page["locator"]>) {
  await select.locator(".strata-select__trigger").click();
  // The listbox renders in a body-level floating layer, outside the
  // component's shadow tree; `:not([hidden])` picks the open instance.
  const popup = page.locator(".strata-select__popup:not([hidden])");
  await expect(popup).toBeVisible();
  await page.waitForTimeout(150);
  return popup;
}

for (const theme of ["light", "dark"] as const) {
  test(`popup fits the longest option without clipping (${theme})`, async ({
    page,
  }) => {
    const select = await openSelect(page);
    await page.evaluate((t) => {
      document.documentElement.setAttribute("data-theme", t);
    }, theme);
    await select.evaluate((el, options) => {
      (el as HTMLElement & { options: unknown }).options = options;
    }, LONG_OPTIONS);
    await select.evaluate(
      (el) =>
        (el as HTMLElement & { updateComplete: Promise<unknown> })
          .updateComplete,
    );

    const popup = await openPopup(page, select);
    const triggerBox = await select
      .locator(".strata-select__trigger")
      .boundingBox();

    const metrics = await popup.evaluate((pop, triggerWidth) => {
      const popRect = pop.getBoundingClientRect();
      const labels = Array.from(
        pop.querySelectorAll(".strata-select__option-label"),
      ).map((label) => ({
        clipped:
          (label as HTMLElement).scrollWidth >
          (label as HTMLElement).clientWidth + 1,
      }));
      return {
        popWidth: popRect.width,
        triggerWidth: triggerWidth ?? 0,
        left: popRect.left,
        right: popRect.right,
        viewportWidth: window.innerWidth,
        labels,
      };
    }, triggerBox?.width ?? 0);

    // At least as wide as the trigger, sized to content, inside the viewport.
    expect(metrics.popWidth).toBeGreaterThanOrEqual(metrics.triggerWidth - 1);
    expect(metrics.left).toBeGreaterThanOrEqual(0);
    expect(metrics.right).toBeLessThanOrEqual(metrics.viewportWidth + 1);
    // No option label is ellipsized.
    expect(metrics.labels.every((l) => !l.clipped)).toBe(true);
    expect(metrics.labels).toHaveLength(LONG_OPTIONS.length);
  });
}

test("popup scrolls instead of overflowing with many options", async ({
  page,
}) => {
  const select = await openSelect(page);
  const many = Array.from({ length: 40 }, (_, i) => `Opción número ${i + 1}`);
  await select.evaluate((el, options) => {
    (el as HTMLElement & { options: unknown }).options = options;
  }, many);
  await select.evaluate(
    (el) =>
      (el as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete,
  );

  const popup = await openPopup(page, select);
  const metrics = await popup.evaluate((pop) => ({
    clientHeight: (pop as HTMLElement).clientHeight,
    scrollHeight: (pop as HTMLElement).scrollHeight,
    viewportHeight: window.innerHeight,
  }));
  // Capped height with internal scroll — never taller than the viewport share.
  expect(metrics.clientHeight).toBeLessThanOrEqual(320);
  expect(metrics.clientHeight).toBeLessThan(metrics.scrollHeight);
  expect(metrics.clientHeight).toBeLessThanOrEqual(metrics.viewportHeight);
});

test("playground property select pops above the panel without clipping", async ({
  page,
}) => {
  await page.goto("/#/tooltip", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Open Playground" }).click();
  const panel = page.getByRole("dialog", { name: "Playground properties" });
  await expect(panel).toBeVisible();

  // The Position control is a real strata-select inside the scrollable,
  // transformed playground panel — the exact clipping scenario.
  const control = panel.locator("strata-select").first();
  await expect(control).toBeVisible();
  await control.locator(".strata-select__trigger").click();

  const popup = page.locator(".strata-select__popup:not([hidden])");
  await expect(popup).toBeVisible();
  const box = await popup.boundingBox();
  expect(box).toBeTruthy();
  const viewport = page.viewportSize()!;
  // Fully inside the viewport — the panel's overflow/transform boxes cannot
  // clip it because it renders in the body-level floating layer.
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width + 1);
  expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height + 1);
  // Options remain clickable inside the layer.
  await popup.locator('[role="option"]').first().click();
  await expect(popup).toBeHidden();
});

test("popup stays inside the viewport on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 420, height: 800 });
  const select = await openSelect(page);
  await select.evaluate((el, options) => {
    (el as HTMLElement & { options: unknown }).options = options;
  }, LONG_OPTIONS);
  await select.evaluate(
    (el) =>
      (el as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete,
  );

  const popup = await openPopup(page, select);
  const box = await popup.boundingBox();
  expect(box).toBeTruthy();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(420 + 1);
});
