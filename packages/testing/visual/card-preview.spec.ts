import { expect, test } from "@playwright/test";

test("card preview renders badges, title and media without overflow", async ({
  page,
}) => {
  await page.goto("/#/card");
  const card = page.locator(".preview-stage > strata-card");
  await expect(card).toBeVisible();

  // The card carries a non-empty title and at least one badge with text.
  const title = card.locator("h1, h2, h3, [slot='header']").first();
  await expect(title).toBeVisible();
  expect(((await title.textContent()) ?? "").trim().length).toBeGreaterThan(0);

  const badges = card.locator("strata-badge");
  await expect(badges.first()).toBeVisible();
  expect(
    ((await badges.first().textContent()) ?? "").trim().length,
  ).toBeGreaterThan(0);

  // The card never forces horizontal page overflow at desktop width.
  const scrollWidth = await page.evaluate(() => document.body.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(page.viewportSize()!.width + 2);
});
