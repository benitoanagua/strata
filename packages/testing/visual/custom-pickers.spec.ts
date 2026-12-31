import { test, expect, type Page } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

async function gotoCatalog(page: Page, hash: string) {
  await stubRemoteFonts(page);
  await page.goto(hash, { waitUntil: "domcontentloaded" });
}

test.describe("strata-select custom picker", () => {
  test("trigger matches field geometry and popup selects via keyboard", async ({
    page,
  }) => {
    await gotoCatalog(page, "/#/select");
    const host = page.locator(".preview-stage > strata-select").first();
    await expect(host).toBeVisible();

    const trigger = host.locator(".strata-select__trigger");
    const box = await trigger.boundingBox();
    expect(Math.round(box!.height)).toBe(40);
    const chevron = host.locator(
      '.strata-select__trigger iconify-icon[icon="carbon:chevron-down"]',
    );
    await expect(chevron).toBeVisible();

    // Chevron geometry: inside the trigger, right-aligned, vertically
    // centered — closed state.
    const chevronBox = async () => {
      const t = await trigger.boundingBox();
      const c = await chevron.boundingBox();
      expect(c!.x).toBeGreaterThanOrEqual(t!.x);
      expect(c!.y).toBeGreaterThanOrEqual(t!.y);
      expect(c!.x + c!.width).toBeLessThanOrEqual(t!.x + t!.width);
      expect(c!.y + c!.height).toBeLessThanOrEqual(t!.y + t!.height);
      // Right padding is 12px: the icon's right edge sits just inside it.
      expect(t!.x + t!.width - (c!.x + c!.width)).toBeLessThanOrEqual(14);
      // Vertically centered within the trigger.
      const tMid = t!.y + t!.height / 2;
      const cMid = c!.y + c!.height / 2;
      expect(Math.abs(tMid - cMid)).toBeLessThanOrEqual(1.5);
      return c!;
    };
    const closedBox = await chevronBox();
    await expect(chevron).toHaveCSS("pointer-events", "none");
    await expect(chevron).toHaveAttribute("aria-hidden", "true");

    await trigger.click();
    // The listbox renders in a body-level floating layer outside the
    // component shadow tree.
    const popup = page.locator(".strata-select__popup:not([hidden])");
    await expect(popup).toBeVisible();
    const options = popup.locator('[role="option"]');
    expect(await options.count()).toBeGreaterThan(0);
    // No check icons: selection is conveyed by background + weight, and
    // every option label shares the same left edge.
    await expect(popup.locator("iconify-icon")).toHaveCount(0);
    const labelXs = await popup
      .locator(".strata-select__option-label")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().x));
    for (const x of labelXs) {
      expect(Math.abs(x - labelXs[0])).toBeLessThanOrEqual(1);
    }
    const selectedOption = popup
      .locator('[role="option"][aria-selected="true"]')
      .first();
    const selectedStyle = await selectedOption.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { bg: cs.backgroundColor, weight: cs.fontWeight };
    });
    const unselectedBg = await popup
      .locator('[role="option"][aria-selected="false"]')
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(selectedStyle.bg).not.toBe(unselectedBg);
    expect(selectedStyle.weight).toBe("600");
    // Open state: identical chevron position (in-place 180° rotation only).
    const openBox = await chevronBox();
    expect(Math.abs(openBox.x - closedBox.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(openBox.y - closedBox.y)).toBeLessThanOrEqual(1);
    // The chevron does not intercept clicks: clicking its center toggles
    // the popup like any other point on the trigger.
    await page.mouse.click(
      openBox.x + openBox.width / 2,
      openBox.y + openBox.height / 2,
    );
    await expect(popup).toBeHidden();

    // Keyboard: arrows move the active descendant, Enter commits.
    await trigger.press("ArrowDown");
    await trigger.press("End");
    await trigger.press("Enter");
    await expect(popup).toBeHidden();
    const value = await host.evaluate(
      (el) => (el as unknown as { value: string }).value,
    );
    expect(value).not.toBe("");

    // Outside click closes without changing the value.
    await trigger.click();
    await expect(popup).toBeVisible();
    await page.mouse.click(5, 5);
    await expect(popup).toBeHidden();
  });

  test("chevron stays centered when the select shows no text", async ({
    page,
  }) => {
    await gotoCatalog(page, "/#/select");
    const host = page.locator(".preview-stage > strata-select").first();
    await expect(host).toBeVisible();
    // Empty value + no options (property AND slotted <option> fallback)
    // → the trigger collapses to a lone chevron.
    await host.evaluate(async (el) => {
      const select = el as unknown as {
        value: string;
        options: unknown[];
        innerHTML: string;
        updateComplete: Promise<unknown>;
      };
      select.value = "";
      select.options = [];
      select.innerHTML = "";
      await select.updateComplete;
      await new Promise((resolve) => setTimeout(resolve, 50));
      await select.updateComplete;
    });

    const trigger = host.locator(".strata-select__trigger");
    const chevron = host.locator(
      '.strata-select__trigger iconify-icon[icon="carbon:chevron-down"]',
    );
    await expect(trigger).toHaveAttribute("data-empty", "true");
    const t = await trigger.boundingBox();
    const c = await chevron.boundingBox();
    expect(c).toBeTruthy();
    // Centered on both axes — not pinned to a padding edge.
    expect(
      Math.abs(t!.x + t!.width / 2 - (c!.x + c!.width / 2)),
    ).toBeLessThanOrEqual(1.5);
    expect(
      Math.abs(t!.y + t!.height / 2 - (c!.y + c!.height / 2)),
    ).toBeLessThanOrEqual(1.5);
  });
});

test.describe("strata-date-field custom calendar", () => {
  test("opens a calendar grid, navigates months and selects a day", async ({
    page,
  }) => {
    await gotoCatalog(page, "/#/date-field");
    const host = page.locator(".preview-stage > strata-date-field").first();
    await expect(host).toBeVisible();

    const field = host.locator(".strata-field");
    const box = await field.boundingBox();
    expect(Math.round(box!.height)).toBe(40);
    const trigger = host.locator(".strata-date-field__trigger");
    await expect(
      trigger.locator('iconify-icon[icon="carbon:calendar"]'),
    ).toBeVisible();

    // Seed a deterministic value before opening.
    await host.evaluate(async (el) => {
      (el as unknown as { value: string }).value = "2026-11-21";
      await (el as unknown as { updateComplete: Promise<unknown> })
        .updateComplete;
    });
    await trigger.click();
    // The calendar is portaled to a body-level floating layer (one per
    // date-field instance) so ancestor overflow/transform/contain boxes
    // cannot clip it. Other date-field instances on the catalog page keep
    // their portaled popovers hidden, so scope to the visible one — this
    // host's calendar just opened.
    const popover = page.locator(".strata-date-field__popover:visible");
    await expect(popover).toBeVisible();
    await expect(popover).toHaveAttribute("role", "dialog");
    await expect(popover.locator('[role="grid"]')).toBeVisible();
    // 4 nav buttons with localized accessible names.
    await expect(popover.locator('[aria-label="Next month"]')).toBeAttached();
    await expect(
      popover.locator('[aria-label="Previous year"]'),
    ).toBeAttached();

    // The catalog seed value is 2026-11-21: its day is marked selected.
    const selected = popover.locator(
      '.strata-date-field__cell[aria-selected="true"] .strata-date-field__day',
    );
    await expect(selected).toHaveAttribute("data-ymd", "2026-11-21");

    // Month navigation keeps the popover open.
    await popover.locator('[aria-label="Next month"]').click();
    await expect(popover).toBeVisible();
    await popover.locator('[aria-label="Previous month"]').click();

    // Select the 10th via click → value becomes 2026-11-10.
    await popover
      .locator('.strata-date-field__day[data-ymd="2026-11-10"]')
      .click();
    await expect(popover).toBeHidden();
    const value = await host.evaluate(
      (el) => (el as unknown as { value: string }).value,
    );
    expect(value).toBe("2026-11-10");

    // Reopen and close with Escape; focus returns to the trigger.
    await trigger.click();
    await expect(popover).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(popover).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});
