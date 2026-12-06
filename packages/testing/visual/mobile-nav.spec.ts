import { expect, test } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

test.beforeEach(async ({ page }) => {
  await stubRemoteFonts(page);
});

const MOBILE_WIDTHS = [320, 360, 390, 430, 768];

test("mobile navigation drawer works across phone and tablet widths", async ({
  page,
}) => {
  for (const width of MOBILE_WIDTHS) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/#/button");

    const toggle = page.getByRole("button", { name: "Toggle navigation" });
    await expect(toggle).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");

    await toggle.click();
    const sidebar = page.locator(".sidebar");
    await expect(sidebar).toBeVisible();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    const scrim = page.getByRole("button", { name: "Close navigation" });
    await expect(scrim).toBeVisible();

    // Drawer stays inside the viewport and no horizontal scroll appears.
    // The slide-in transition takes a moment; poll until it settles.
    await expect
      .poll(async () => {
        const box = await sidebar.boundingBox();
        return box ? box.x : -Infinity;
      })
      .toBeGreaterThanOrEqual(-1);
    const box = await sidebar.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
    const horizontalOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(horizontalOverflow).toBeLessThanOrEqual(1);

    // The fixed toggle must not cover the STRATA brand while open.
    const brandBox = await page.locator(".brand-mark").boundingBox();
    const toggleBox = await toggle.boundingBox();
    expect(brandBox).not.toBeNull();
    expect(toggleBox).not.toBeNull();
    const overlaps =
      brandBox!.x < toggleBox!.x + toggleBox!.width &&
      brandBox!.x + brandBox!.width > toggleBox!.x &&
      brandBox!.y < toggleBox!.y + toggleBox!.height &&
      brandBox!.y + brandBox!.height > toggleBox!.y;
    expect(overlaps).toBe(false);

    // Document scroll is locked while the drawer is open.
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .toBe("hidden");

    // Search inside the drawer filters the component tree.
    const search = page.locator(".sidebar-search input");
    await search.fill("slideshow");
    await expect(
      page.locator(".sidebar-nav").getByText("Slideshow", { exact: true }),
    ).toBeVisible();
    await search.fill("");

    // Escape closes the drawer and restores document scroll.
    await page.keyboard.press("Escape");
    await expect(scrim).toHaveCount(0);
    await expect
      .poll(() => page.evaluate(() => document.body.style.overflow))
      .not.toBe("hidden");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  }
});

test("mobile drawer closes via scrim and via component selection", async ({
  page,
}) => {
  // Component selection waits on search filtering plus tree re-expansion,
  // which can be slow while screenshot tests saturate the worker.
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/#/button");
  const toggle = page.getByRole("button", { name: "Toggle navigation" });

  // Scrim click closes. Click the visible strip right of the drawer: the
  // scrim's center sits under the sidebar (z-index), and the Playground edge
  // handle covers the middle of the right edge, so aim low on the strip.
  await toggle.click();
  await page
    .getByRole("button", { name: "Close navigation" })
    .click({ position: { x: 380, y: 700 } });
  await expect(page.locator(".sidebar-scrim")).toHaveCount(0);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");

  // Selecting a component navigates and closes the drawer. The tree only
  // renders expanded branches, so filter by search first.
  await toggle.click();
  const search = page.locator(".sidebar-search input");
  await expect(search).toBeVisible();
  await search.fill("slideshow");
  const result = page
    .locator(".sidebar-nav")
    .getByText("Slideshow", { exact: true });
  await expect(result).toBeVisible();
  await result.click();
  await expect(page).toHaveURL(/#\/slideshow/);
  await expect(page.locator(".sidebar-scrim")).toHaveCount(0);
});

test("desktop keeps the sidebar static without drawer chrome", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/#/button");
  await expect(page.locator(".sidebar")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Toggle navigation" }),
  ).toBeHidden();
  await expect(page.locator(".sidebar-scrim")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.locator(".sidebar")).toBeVisible();
});
