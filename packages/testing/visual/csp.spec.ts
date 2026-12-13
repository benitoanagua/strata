import { expect, test } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

/**
 * CSP contract: components must work under a strict policy that does NOT allow
 * `style-src-attr 'unsafe-inline'`. Dynamic values (progress widths, popup
 * positions, skeleton sizes) are applied through CSSOM / constructable
 * stylesheets, never through inline style attributes or styleMap output that
 * lands as a `style` attribute.
 *
 * The fixture (fixtures/csp-host.html) is served by visual/fixtures/
 * static-server.mjs with a `<meta>` CSP of
 * `default-src 'self'; script-src 'self'; style-src 'self'; …`.
 */
const HOST =
  "http://127.0.0.1:5199/packages/testing/visual/fixtures/csp-host.html";

test.beforeEach(async ({ page }) => {
  await stubRemoteFonts(page);
});

test("components render and interact under strict CSP without inline-style violations", async ({
  page,
}) => {
  const cspViolations: string[] = [];
  const pageErrors: string[] = [];
  page.on("console", (msg) => {
    if (
      msg.type() === "error" &&
      /Content Security Policy|Refused to/i.test(msg.text())
    ) {
      cspViolations.push(msg.text());
    }
  });
  page.on("pageerror", (error) => pageErrors.push(String(error)));

  await page.goto(HOST);
  await expect
    .poll(() =>
      page.evaluate(() => customElements.get("strata-progress") !== undefined),
    )
    .toBe(true);

  // Components actually styled: adoptedStyleSheets must not be blocked.
  const progress = page.locator("#progress");
  await expect(progress).toBeVisible();
  const barWidth = await progress.evaluate((el) => {
    const bar = el.shadowRoot?.querySelector(
      "[class*='bar'], [role='progressbar']",
    );
    return bar ? getComputedStyle(bar).width : "";
  });
  expect(barWidth).not.toBe("0px");

  // Skeleton sizes come from props → CSSOM/custom properties, not style attrs.
  const skeleton = page.locator("#skeleton");
  await expect(skeleton).toBeVisible();
  await expect(skeleton.locator(".skeleton").first()).toHaveCSS(
    "width",
    "120px",
  );

  // Note: CSSOM writes (el.style.*) legitimately reflect into `style`
  // attributes; what matters is that Chromium does not report CSP violations
  // for them (asserted via cspViolations below) and the values apply.

  // Select popup: positioned via CSSOM (top/left), not a style attribute.
  await page.locator("#select").click();
  const selectListbox = page.getByRole("listbox");
  await expect(selectListbox).toBeVisible();
  const popupBox = await selectListbox.boundingBox();
  expect(popupBox).not.toBeNull();
  expect(popupBox!.y).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expect(selectListbox).toBeHidden();

  // DateField popover: opens and positions via CSSOM under CSP.
  await page
    .locator("#date")
    .getByRole("button", { name: /Pick a day/ })
    .click();
  await expect(page.getByRole("grid")).toBeVisible();

  await page.setViewportSize({ width: 375, height: 812 });
  const shellToggle = page.getByRole("button", { name: "Open navigation" });
  await shellToggle.click();
  await expect(
    page.getByRole("button", { name: "Close navigation" }).first(),
  ).toHaveAttribute("aria-expanded", "true");
  const hasInlineStyles = await page.evaluate(() => {
    const host = document.querySelector("#shell")!;
    return (
      host.hasAttribute("style") ||
      Array.from(host.shadowRoot!.querySelectorAll("[style]")).length > 0
    );
  });
  expect(hasInlineStyles).toBe(false);

  expect(cspViolations).toEqual([]);
  expect(pageErrors).toEqual([]);
});
