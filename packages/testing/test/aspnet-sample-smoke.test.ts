/**
 * Smoke test for integrations/aspnet/sample — requires a running .NET 8/10 SDK
 * and Playwright browsers.
 *
 * NOT connected to `pnpm check` or the CI `visual` job: the sample depends on
 * `dotnet run` and a Kestrel process, which are not available in the standard
 * Node CI environment. Run manually:
 *
 *   cd integrations/aspnet/sample && dotnet run &
 *   cd packages/testing && pnpm vitest run test/aspnet-sample-smoke.test.ts
 *
 * What it checks:
 *   1. No CSP violations in the browser console on page load.
 *   2. Submitting the form with valid data posts FormData correctly.
 *   3. Submitting with empty fields shows server-side ModelState errors in
 *      the strata-text-field error zones (role="alert").
 */

import { chromium } from "@playwright/test";
import { describe, it, expect, beforeAll, afterAll } from "vitest";

// @NOTE-NOT-EXECUTED: this test requires `dotnet run` in
// integrations/aspnet/sample and Playwright browsers installed.
// Mark as skipped so it never runs blindly in CI.
describe.skip("aspnet sample smoke (requires dotnet run + Playwright)", () => {
  const BASE = "http://localhost:5000";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let browser: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let page: any;

  beforeAll(async () => {
    browser = await chromium.launch();
    page = await browser.newPage();
  });

  afterAll(async () => {
    await browser?.close();
  });

  it("loads with no CSP violations", async () => {
    const cspViolations: string[] = [];
    page.on("console", (msg: { type(): string; text(): string }) => {
      if (
        msg.type() === "error" &&
        msg.text().includes("Content Security Policy")
      ) {
        cspViolations.push(msg.text());
      }
    });
    await page.goto(BASE);
    await page.waitForLoadState("networkidle");
    expect(cspViolations).toHaveLength(0);
  });

  it("strata components upgrade (custom elements defined)", async () => {
    await page.goto(BASE);
    const defined = await page.evaluate(
      () =>
        customElements.get("strata-text-field") !== undefined &&
        customElements.get("strata-button") !== undefined,
    );
    expect(defined).toBe(true);
  });

  it("form submit with valid data shows success alert", async () => {
    await page.goto(BASE);
    await page.fill("strata-text-field[name=Name] input", "Test User");
    await page.fill("strata-text-field[name=Email] input", "test@example.com");
    await page.fill(
      "strata-text-field[name=Message] input",
      "Hello from smoke test",
    );
    await page.click("strata-button[type=submit]");
    await page.waitForLoadState("networkidle");
    const alert = page.locator("strata-alert[type=success]");
    await expect(alert).toBeVisible();
    await expect(alert).toContainText("Test User");
  });

  it("empty submit shows server-side validation errors in role=alert zones", async () => {
    await page.goto(BASE);
    await page.click("strata-button[type=submit]");
    await page.waitForLoadState("networkidle");
    // Each strata-text-field with error renders an error zone with role=alert
    const errors = page.locator("[role=alert]");
    await expect(errors.first()).toBeVisible();
  });
});
