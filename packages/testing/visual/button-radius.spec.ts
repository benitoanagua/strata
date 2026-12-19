import { test, expect, type Page } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

const SIZES = ["small", "medium", "large"] as const;
const VARIANTS = ["filled", "outlined", "text", "elevated", "tonal"] as const;
const COLORS = ["primary", "error", "success", "warning"] as const;

async function gotoCatalog(page: Page) {
  await stubRemoteFonts(page);
  await page.goto("/#/button", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => customElements.whenDefined("strata-button"));
}

test.describe("strata-button border radius", () => {
  test("is uniform across every size × variant × color combination", async ({
    page,
  }) => {
    await gotoCatalog(page);

    const report = await page.evaluate(
      async ({ sizes, variants, colors }) => {
        const host = document.createElement("div");
        document.body.appendChild(host);
        const expected = getComputedStyle(document.documentElement)
          .getPropertyValue("--strata-radius-medium")
          .trim();

        const matrix: Record<string, string> = {};
        let cornersOk = true;
        let ripple = "";

        for (const size of sizes) {
          for (const variant of variants) {
            for (const color of colors) {
              const el = document.createElement("strata-button");
              el.setAttribute("label", "Go");
              el.setAttribute("size", size);
              el.setAttribute("variant", variant);
              el.setAttribute("color", color);
              host.appendChild(el);
              await (el as HTMLElement & { updateComplete: Promise<unknown> })
                .updateComplete;

              const inner = el.querySelector(".strata-button") as HTMLElement;
              const style = getComputedStyle(inner);
              const radii = [
                style.borderTopLeftRadius,
                style.borderTopRightRadius,
                style.borderBottomRightRadius,
                style.borderBottomLeftRadius,
              ];
              if (new Set(radii).size !== 1) cornersOk = false;
              matrix[`${size}/${variant}/${color}`] = radii[0];

              if (!ripple) {
                const rippleEl = el.querySelector(
                  ".strata-button__ripple",
                ) as HTMLElement;
                ripple = getComputedStyle(rippleEl).borderTopLeftRadius;
              }
              el.remove();
            }
          }
        }
        host.remove();
        return { expected, matrix, cornersOk, ripple };
      },
      { sizes: SIZES, variants: VARIANTS, colors: COLORS },
    );

    expect(Object.keys(report.matrix)).toHaveLength(
      SIZES.length * VARIANTS.length * COLORS.length,
    );
    expect(report.cornersOk).toBe(true);
    for (const [combo, radius] of Object.entries(report.matrix)) {
      expect(radius, `${combo} border-radius`).toBe(report.expected);
    }
    // Ripple clipping inherits the control radius.
    expect(report.ripple).toBe(report.expected);
  });

  test("is unchanged by disabled, loading, icon, link and full-width states", async ({
    page,
  }) => {
    await gotoCatalog(page);

    const report = await page.evaluate(async () => {
      const host = document.createElement("div");
      document.body.appendChild(host);
      const expected = getComputedStyle(document.documentElement)
        .getPropertyValue("--strata-radius-medium")
        .trim();

      const cases: Record<string, Record<string, string>> = {
        default: {},
        disabled: { disabled: "" },
        loading: { loading: "" },
        "icon-only": { icon: "carbon:star", "aria-label": "Favorite" },
        "icon-trailing": {
          icon: "carbon:arrow-right",
          "trailing-icon": "",
        },
        link: { href: "/docs" },
        "full-width": { "full-width": "" },
      };

      const states: Record<string, string> = {};
      for (const [name, attrs] of Object.entries(cases)) {
        const el = document.createElement("strata-button");
        el.setAttribute("label", "Go");
        for (const [attr, value] of Object.entries(attrs)) {
          el.setAttribute(attr, value);
        }
        host.appendChild(el);
        await (el as HTMLElement & { updateComplete: Promise<unknown> })
          .updateComplete;
        const inner = el.querySelector(".strata-button") as HTMLElement;
        states[name] = getComputedStyle(inner).borderTopLeftRadius;
        el.remove();
      }
      host.remove();
      return { expected, states };
    });

    for (const [name, radius] of Object.entries(report.states)) {
      expect(radius, `${name} border-radius`).toBe(report.expected);
    }
  });

  test("is unchanged by hover, active and focus interactions", async ({
    page,
  }) => {
    await gotoCatalog(page);

    const expected = await page.evaluate(() =>
      getComputedStyle(document.documentElement)
        .getPropertyValue("--strata-radius-medium")
        .trim(),
    );

    await page.evaluate(() => {
      const el = document.createElement("strata-button");
      el.id = "radius-interaction-probe";
      el.setAttribute("label", "Interact");
      el.setAttribute("variant", "filled");
      document.body.appendChild(el);
    });
    const probe = page.locator("#radius-interaction-probe .strata-button");
    await expect(probe).toBeAttached();

    const radius = () =>
      probe.evaluate((el) => getComputedStyle(el).borderTopLeftRadius);

    expect(await radius()).toBe(expected);

    await probe.hover();
    await page.waitForTimeout(250);
    expect(await radius()).toBe(expected);

    await page.mouse.down();
    await page.waitForTimeout(50);
    expect(await radius()).toBe(expected);
    await page.mouse.up();

    // Keyboard focus applies :focus-visible; radius must not change.
    await probe.focus();
    await page.keyboard.press("Tab");
    await probe.focus();
    expect(await radius()).toBe(expected);
  });

  test("keeps the loading spinner circular", async ({ page }) => {
    await gotoCatalog(page);

    const spinnerRadius = await page.evaluate(async () => {
      const el = document.createElement("strata-button");
      el.setAttribute("label", "Wait");
      el.setAttribute("loading", "");
      document.body.appendChild(el);
      await (el as HTMLElement & { updateComplete: Promise<unknown> })
        .updateComplete;
      const spinnerHost = el.querySelector(
        ".strata-button__spinner",
      ) as HTMLElement & { updateComplete: Promise<unknown> };
      await spinnerHost.updateComplete;
      const spinner = (spinnerHost.shadowRoot?.querySelector(
        ".strata-spinner",
      ) ?? spinnerHost.querySelector(".strata-spinner")) as HTMLElement;
      const style = getComputedStyle(spinner);
      const result = {
        radius: style.borderTopLeftRadius,
        allCornersEqual:
          style.borderTopLeftRadius === style.borderTopRightRadius &&
          style.borderTopRightRadius === style.borderBottomRightRadius &&
          style.borderBottomRightRadius === style.borderBottomLeftRadius,
        width: spinner.offsetWidth,
      };
      el.remove();
      return result;
    });

    // 50% of a 14px spinner is 7px; browsers may serialize either form.
    const expectedSpinner =
      spinnerRadius.radius === "50%" ||
      spinnerRadius.radius === `${spinnerRadius.width / 2}px`;
    expect(spinnerRadius.allCornersEqual, "spinner corners differ").toBe(true);
    expect(expectedSpinner, `spinner radius ${spinnerRadius.radius}`).toBe(
      true,
    );
  });
});
