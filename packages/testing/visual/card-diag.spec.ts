import { test } from "@playwright/test";

test("card badge diagnostic", async ({ page }) => {
  await page.goto("http://localhost:5174/#/card");
  await page.waitForSelector(".preview-stage", {
    state: "visible",
    timeout: 30000,
  });
  await page.waitForTimeout(1000);
  const info = await page.evaluate(() => {
    const stage = document.querySelector(".preview-stage");
    const card = stage?.querySelector("strata-card");
    if (!card) return { error: "no card" };
    const cs = getComputedStyle(card);
    const r = card.getBoundingClientRect();
    return {
      hostW: Math.round(r.width),
      hostFlex: cs.flex,
      badgeCount: card.querySelectorAll("strata-badge").length,
      h3: card.querySelector("h3")?.getBoundingClientRect()
        ? {
            w: Math.round(
              card.querySelector("h3")!.getBoundingClientRect().width,
            ),
            h: Math.round(
              card.querySelector("h3")!.getBoundingClientRect().height,
            ),
          }
        : null,
      badgeEl:
        card.querySelector("strata-badge")?.outerHTML?.slice(0, 100) || null,
      textLen: card.textContent?.length ?? 0,
      text: card.textContent?.slice(0, 200) || null,
      headerHtml:
        card.querySelector('[slot="header"]')?.innerHTML?.slice(0, 200) || null,
    };
  });
  console.log("BADGE_DIAG", JSON.stringify(info, null, 2));
});
