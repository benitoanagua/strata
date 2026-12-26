import { test, expect, type Page } from "@playwright/test";

/**
 * Geometry contract for strata-filters: the category chips are real
 * strata-badge instances and every single-line control (search field,
 * facet selects) shares the same 40px control height on one baseline.
 */

async function openFilters(page: Page) {
  await page.goto("/#/filters", { waitUntil: "domcontentloaded" });
  const launcher = page.locator(".preview-stage > .preview-launch");
  if (await launcher.count()) await launcher.click();
  const bar = page.locator(".preview-stage > strata-filters");
  await expect(bar).toBeAttached();
  await page.waitForTimeout(400);
  return bar;
}

interface ControlRects {
  search: { top: number; height: number } | null;
  selectHost: { top: number; height: number } | null;
  selectTrigger: { top: number; height: number } | null;
}

async function measureControls(page: Page): Promise<ControlRects> {
  return page.evaluate(() => {
    const bar = document.querySelector(
      ".preview-stage > strata-filters",
    ) as HTMLElement;
    const rect = (el: Element | null | undefined) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: r.top, height: r.height };
    };
    const search = bar.shadowRoot?.querySelector("strata-search-field");
    const select = bar.shadowRoot?.querySelector("strata-select");
    return {
      search: rect(
        search?.shadowRoot?.querySelector(".strata-field") ?? undefined,
      ),
      selectHost: rect(select ?? undefined),
      selectTrigger: rect(
        select?.shadowRoot?.querySelector(".strata-select__trigger") ??
          undefined,
      ),
    };
  });
}

for (const theme of ["light", "dark"] as const) {
  test(`search field and facet select share height and baseline (${theme})`, async ({
    page,
  }) => {
    await openFilters(page);
    await page.evaluate((t) => {
      document.documentElement.setAttribute("data-theme", t);
    }, theme);
    await page.waitForTimeout(100);

    const { search, selectHost, selectTrigger } = await measureControls(page);
    expect(search).toBeTruthy();
    expect(selectHost).toBeTruthy();
    expect(selectTrigger).toBeTruthy();
    // Identical outer height and identical top edge: the hidden facet label
    // must not add a row above the trigger.
    expect(selectTrigger!.height).toBeCloseTo(search!.height, 1);
    expect(selectTrigger!.top).toBeCloseTo(search!.top, 1);
    expect(selectHost!.height).toBeCloseTo(selectTrigger!.height, 1);
  });
}

test("category chips are capsule strata-badge buttons with aria-pressed", async ({
  page,
}) => {
  const bar = await openFilters(page);

  const chips = bar.locator("strata-badge");
  await expect(chips.first()).toBeAttached();
  const count = await chips.count();
  expect(count).toBeGreaterThanOrEqual(4); // Todos + Historia/Ciencia/Arte/Geografía

  for (let i = 0; i < count; i++) {
    const badge = chips.nth(i);
    // Category chips are the standard Badge in interactive mode — there is
    // no parallel chip variant.
    await expect(badge).not.toHaveAttribute("variant", /.*/);
    const button = badge.locator("button.strata-badge--interactive");
    await expect(button).toHaveCount(1);
    // Capsule: the rendered radius reaches at least half the chip height.
    const metrics = await button.evaluate((el) => {
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return {
        radius: parseFloat(style.borderTopLeftRadius) || 0,
        height: rect.height,
      };
    });
    expect(metrics.radius).toBeGreaterThanOrEqual(metrics.height / 2);
    expect(metrics.height).toBeLessThanOrEqual(32);
  }

  // Keyboard: Enter on a focused chip toggles the pressed state.
  const historia = bar.locator('strata-badge[label="Historia"]');
  const chipButton = historia.locator("button");
  await chipButton.focus();
  await expect(chipButton).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(chipButton).toHaveAttribute("aria-pressed", "true");
});

test("controls stay aligned when the bar wraps on narrow widths", async ({
  page,
}) => {
  await page.setViewportSize({ width: 420, height: 800 });
  await openFilters(page);

  const { search, selectTrigger } = await measureControls(page);
  expect(search).toBeTruthy();
  expect(selectTrigger).toBeTruthy();
  expect(selectTrigger!.height).toBeCloseTo(search!.height, 1);

  // No horizontal overflow introduced by the criteria cluster.
  const overflow = await page.evaluate(() => {
    const bar = document.querySelector(
      ".preview-stage > strata-filters",
    ) as HTMLElement;
    return bar.scrollWidth - bar.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(1);
});
