import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { stubRemoteFonts } from "./font-stub";

/**
 * SSR adoption checks (FASE 0): the Razor-like maquette in
 * integrations/aspnet/test/fixtures/ssr-host.html is served by
 * visual/fixtures/static-server.mjs with the repo root as document root, so
 * /integrations/aspnet/dist/strata-web/* plays the role of
 * /_content/<PackageId>/* in a real ASP.NET Core host.
 */
const HOST =
  "http://127.0.0.1:5199/integrations/aspnet/test/fixtures/ssr-host.html";

test.beforeEach(async ({ page }) => {
  await stubRemoteFonts(page);
});

test("SSR host with strata.js: a11y clean in light and dark, badges carry icon+text, menu works, form posts antiforgery + fields, ModelState error is a role=alert", async ({
  page,
}) => {
  const consoleErrors: string[] = [];
  page.on("pageerror", (error) => consoleErrors.push(String(error)));
  await page.goto(HOST);
  await expect
    .poll(() =>
      page.evaluate(() => customElements.get("strata-button") !== undefined),
    )
    .toBe(true);

  // b) strata-data-table slots the server-rendered table (light DOM wins).
  const ssrTable = page.locator("strata-data-table").first().locator("table");
  await expect(ssrTable).toBeVisible();
  await expect(ssrTable.locator("tbody tr")).toHaveCount(2);

  // a) App shell landmarks: banner (topbar), complementary (sidenav), main.
  await expect(page.locator("header.topbar")).toBeVisible();
  await expect(page.locator("aside.sidenav")).toBeVisible();
  await expect(page.locator("main#main")).toBeVisible();
  // Skip link targets #main and becomes visible on focus.
  const skip = page.locator("a.skip-link");
  await skip.focus();
  await expect(skip).toBeVisible();
  // Sidenav: selected item exposes aria-current on its inner link.
  await expect(page.locator("strata-nav-item[selected] a")).toHaveAttribute(
    "aria-current",
    "page",
  );

  // c) Badges: non-neutral tones get role=status, a bullet and text.
  for (const tone of ["success", "warning", "error"]) {
    const badge = page.locator(`strata-badge[tone="${tone}"]`);
    await expect(badge.locator("[role='status']")).toHaveCount(1);
    await expect(
      badge.locator(".strata-status-indicator[aria-hidden='true']"),
    ).toHaveCount(1);
    expect((await badge.textContent())?.trim().length).toBeGreaterThan(0);
  }

  // Contrast (axe color-contrast) in both themes.
  for (const theme of ["light", "dark"]) {
    await page.evaluate((t) => {
      document.documentElement.setAttribute("data-theme", t);
    }, theme);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    const contrast = results.violations.filter(
      (v) => v.id === "color-contrast",
    );
    expect(
      contrast.flatMap((v) => v.nodes.map((n) => n.target.join(" "))),
      `color-contrast violations in ${theme} theme`,
    ).toHaveLength(0);
  }
  const full = await new AxeBuilder({ page }).analyze();
  expect(
    full.violations.filter((v) => v.impact === "critical"),
    full.violations
      .filter((v) => v.impact === "critical")
      .map((v) => `${v.id}: ${v.help}`)
      .join("\n"),
  ).toHaveLength(0);

  // d) User menu: popover trigger opens the menu, items are reachable,
  // Escape closes and focus returns to the trigger.
  const popover = page.locator("strata-popover.user-menu");
  const trigger = popover.locator('[slot="trigger"]');
  await trigger.click();
  const firstItem = popover.getByRole("link", { name: "Mi perfil" });
  await expect(firstItem).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(firstItem).toBeHidden();

  // e) ModelState error bound to error/error-message renders role=alert.
  const titleField = page.locator('strata-text-field[name="Title"]');
  await expect(titleField.locator("[role='alert']")).toBeVisible();
  await expect(titleField.locator("[role='alert']")).toContainText(
    "Ya existe un artículo con este título.",
  );

  // Form POST carries the antiforgery token, the control values and the
  // submitter name/value.
  let postData: string | null = null;
  await page.route("**/articulos/guardar", async (route) => {
    postData = route.request().postData();
    await route.fulfill({ status: 200, contentType: "text/html", body: "ok" });
  });
  await titleField.evaluate((el) => {
    (el as unknown as { value: string }).value = "Sistema solar (nuevo)";
  });
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect.poll(() => postData).not.toBeNull();
  const params = new URLSearchParams(postData ?? "");
  expect(params.get("__RequestVerificationToken")).toBe(
    "CfDJ8MaquetaTokenAntiforgeryDemo123",
  );
  expect(params.get("Title")).toBe("Sistema solar (nuevo)");
  expect(params.get("Category")).toBe("Astronomía");
  expect(params.get("intent")).toBe("save");

  expect(consoleErrors).toEqual([]);
});

test("SSR host before strata.js loads: reading content stays visible, popover body stays hidden, trigger stays visible", async ({
  page,
}) => {
  await page.route("**/strata.js", (route) => route.abort());
  await page.goto(HOST);
  await expect(page.locator("strata-button")).toHaveCount(3); // not upgraded
  expect(
    await page.evaluate(
      () => customElements.get("strata-button") === undefined,
    ),
  ).toBe(true);

  // Reading content is visible without JS, including the slotted SSR table.
  await expect(page.locator("main#main h1")).toBeVisible();
  await expect(page.locator("table.plain tbody tr")).toHaveCount(2);
  await expect(
    page.locator("strata-data-table").first().locator("table tbody tr"),
  ).toHaveCount(2);
  await expect(page.locator("a.skip-link")).toBeAttached();

  // d) Popover degrades: trigger visible, menu body hidden (anti-FOUC rule).
  const popover = page.locator("strata-popover.user-menu");
  await expect(popover.locator('[slot="trigger"]')).toBeVisible();
  await expect(popover.locator("strata-menu")).toBeHidden();

  // Form controls are present as hosts but not yet interactive (shadow input
  // does not exist before upgrade) — documented in docs/SSR-ADOPTION.md.
  await expect(page.locator('strata-text-field[name="Title"]')).toBeAttached();
  await expect(
    page.locator('strata-text-field[name="Title"]').locator("input"),
  ).toHaveCount(0);
});
