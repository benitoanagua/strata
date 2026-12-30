import { expect, test } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

test.beforeEach(async ({ page }) => {
  await stubRemoteFonts(page);
});

const gallery = (page: import("@playwright/test").Page) =>
  page.locator(".preview-stage > strata-gallery");

const setGalleryAttrs = (
  page: import("@playwright/test").Page,
  attrs: Record<string, string>,
) =>
  gallery(page).evaluate((el, entries) => {
    for (const [name, value] of entries) el.setAttribute(name, value);
  }, Object.entries(attrs));

test("Gallery lightbox opens, navigates by keyboard/buttons and resets on close", async ({
  page,
}) => {
  await page.goto("/#/gallery");
  await expect(gallery(page)).toBeVisible();

  // Open via the first figure.
  await gallery(page).locator("figure").first().click();
  const dialog = page.getByRole("dialog", { name: "Gallery" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".counter")).toHaveText("1 / 5");

  // Next/previous controls update the counter.
  await dialog.getByRole("button", { name: "Next media" }).click();
  await expect(dialog.locator(".counter")).toHaveText("2 / 5");
  await dialog.getByRole("button", { name: "Previous media" }).click();
  await expect(dialog.locator(".counter")).toHaveText("1 / 5");

  // Arrow keys navigate inside the dialog.
  await page.keyboard.press("ArrowRight");
  await expect(dialog.locator(".counter")).toHaveText("2 / 5");
  await page.keyboard.press("ArrowLeft");
  await expect(dialog.locator(".counter")).toHaveText("1 / 5");

  // Escape closes and state resets: reopening starts at item 1.
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await gallery(page).locator("figure").first().click();
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".counter")).toHaveText("1 / 5");
});

test("Gallery dot navigation selects items and counter can be hidden", async ({
  page,
}) => {
  await page.goto("/#/gallery");
  await setGalleryAttrs(page, { navigation: "dots" });
  await gallery(page).locator("figure").first().click();
  const dialog = page.getByRole("dialog", { name: "Gallery" });
  await expect(dialog).toBeVisible();

  const dots = dialog.locator(".navigation.dots button");
  await expect(dots).toHaveCount(5);
  await dots.nth(2).click();
  await expect(dialog.locator(".counter")).toHaveText("3 / 5");
  await expect(dots.nth(2)).toHaveAttribute("aria-current", "true");
  await expect(dots.nth(0)).toHaveAttribute("aria-current", "false");

  // Hiding the counter must not displace the close button. The playground
  // applies control values as properties, so toggle the property directly.
  await gallery(page).evaluate(
    (el) =>
      ((el as HTMLElement & { showCounter: boolean }).showCounter = false),
  );
  await expect(dialog.locator(".counter")).toHaveCount(0);
  const close = dialog.getByRole("button", { name: "Close gallery" });
  await expect(close).toBeVisible();
  const box = await close.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x + box!.width).toBeLessThanOrEqual(1280);
});

test("Gallery autoplay advances and pauses on hover when enabled", async ({
  page,
}) => {
  await page.goto("/#/gallery");
  await setGalleryAttrs(page, {
    autoplay: "true",
    "autoplay-interval": "1000",
    "pause-on-hover": "true",
  });
  await gallery(page).locator("figure").first().click();
  const dialog = page.getByRole("dialog", { name: "Gallery" });
  await expect(dialog.locator(".counter")).toHaveText("1 / 5");

  // Hover pauses autoplay: the counter stays put.
  await dialog.locator(".stage").hover();
  await page.waitForTimeout(1600);
  await expect(dialog.locator(".counter")).toHaveText("1 / 5");

  // Leaving resumes; the counter advances within a few intervals.
  await page.mouse.move(10, 10);
  await expect(dialog.locator(".counter")).toHaveText("2 / 5", {
    timeout: 4000,
  });
});

test("Sortable kanban reorders via keyboard and moves cards across columns", async ({
  page,
}) => {
  await page.goto("/#/scenario/sortable-kanban");
  const firstList = page.locator("strata-sortable").first();
  await expect(firstList).toBeVisible();

  const orderIn = (list: import("@playwright/test").Locator) =>
    list.evaluate((el) => {
      const slot = (el as HTMLElement).shadowRoot?.querySelector("slot");
      return (slot?.assignedElements() ?? []).map((item) =>
        item.textContent?.replace(/\s+/g, " ").trim(),
      );
    });

  // Keyboard: ArrowDown swaps the focused card with the next sibling.
  const firstCard = firstList.locator("article.task-card").first();
  await firstCard.focus();
  await page.keyboard.press("ArrowDown");
  await expect
    .poll(() => orderIn(firstList))
    .toEqual([
      expect.stringContaining("Definir enfoque"),
      expect.stringContaining("Revisar fuentes"),
      expect.stringContaining("Contactar archivo histórico"),
    ]);

  // Pointer drag: move "Revisar fuentes" from column 1 to column 2.
  const card = firstList
    .locator("article.task-card", { hasText: "Revisar fuentes" })
    .first();
  const targetList = page.locator("strata-sortable").nth(1);
  await card.scrollIntoViewIfNeeded();
  await targetList.scrollIntoViewIfNeeded();
  const cardBox = await card.boundingBox();
  const targetBox = await targetList.boundingBox();
  expect(cardBox).not.toBeNull();
  expect(targetBox).not.toBeNull();

  await page.mouse.move(
    cardBox!.x + cardBox!.width / 2,
    cardBox!.y + cardBox!.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    targetBox!.x + targetBox!.width / 2,
    targetBox!.y + targetBox!.height / 2,
    { steps: 12 },
  );
  await page.mouse.up();

  await expect
    .poll(() => orderIn(targetList))
    .toEqual(
      expect.arrayContaining([
        expect.stringContaining("Revisar fuentes"),
        expect.stringContaining("Redactar borrador"),
      ]),
    );
  await expect
    .poll(() => orderIn(firstList))
    .toEqual([
      expect.stringContaining("Definir enfoque"),
      expect.stringContaining("Contactar archivo histórico"),
    ]);
  await expect(page.locator(".kanban-status")).toContainText("añadida");
});
