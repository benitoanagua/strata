import { test, expect, type Page } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

async function gotoCatalog(page: Page) {
  await stubRemoteFonts(page);
  await page.goto("/#/search-field", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => customElements.whenDefined("strata-search-field"));
}

test.describe("strata-search-field clear button", () => {
  test("shows only with a value and suppresses the native cancel button", async ({
    page,
  }) => {
    await gotoCatalog(page);

    const report = await page.evaluate(async () => {
      const mount = async (attrs: Record<string, string>) => {
        const el = document.createElement("strata-search-field");
        for (const [name, value] of Object.entries(attrs)) {
          el.setAttribute(name, value);
        }
        document.body.appendChild(el);
        await (el as HTMLElement & { updateComplete: Promise<unknown> })
          .updateComplete;
        return el;
      };

      const empty = await mount({ label: "Search" });
      const emptyRoot = empty.shadowRoot!;
      const emptyClear = emptyRoot.querySelector(".strata-search-field__clear");
      const emptySearchIcon = emptyRoot.querySelector(
        'iconify-icon[icon="carbon:search"]',
      );

      const filled = await mount({ label: "Search", value: "wiki" });
      const filledRoot = filled.shadowRoot!;
      const filledClear = filledRoot.querySelector(
        ".strata-search-field__clear",
      ) as HTMLButtonElement | null;
      const filledIcon = filledClear?.querySelector("iconify-icon");
      const clearBox = filledClear?.getBoundingClientRect();

      // getComputedStyle on ::-webkit-search-* pseudos is unreliable in
      // Blink, so verify the suppression rule is actually loaded instead.
      const cancelRules = Array.from(
        empty.shadowRoot!.adoptedStyleSheets ?? [],
      ).flatMap((sheet) =>
        Array.from(sheet.cssRules).filter((rule) =>
          rule.cssText.includes("webkit-search-cancel-button"),
        ),
      );

      const fieldBox = (root: ShadowRoot) =>
        (
          root.querySelector(".strata-field") as HTMLElement
        ).getBoundingClientRect().height;

      const result = {
        emptyHasClear: Boolean(emptyClear),
        emptyHasSearchIcon: Boolean(emptySearchIcon),
        emptyFieldHeight: fieldBox(emptyRoot),
        cancelRules: cancelRules.map((rule) => rule.cssText),
        filledHasClear: Boolean(filledClear),
        clearType: filledClear?.getAttribute("type"),
        clearAriaLabel: filledClear?.getAttribute("aria-label"),
        clearIcon: filledIcon?.getAttribute("icon"),
        clearIconAriaHidden: filledIcon?.getAttribute("aria-hidden"),
        clearVisible: Boolean(
          clearBox && clearBox.width > 0 && clearBox.height > 0,
        ),
        filledFieldHeight: fieldBox(filledRoot),
      };
      empty.remove();
      filled.remove();
      return result;
    });

    expect(report.emptyHasClear).toBe(false);
    expect(report.emptyHasSearchIcon).toBe(true);
    expect(report.filledHasClear).toBe(true);
    expect(report.clearType).toBe("button");
    expect(report.clearAriaLabel).toBeTruthy();
    expect(report.clearIcon).toBe("carbon:close");
    expect(report.clearIconAriaHidden).toBe("true");
    expect(report.clearVisible).toBe(true);
    // The clear button must not grow the field.
    expect(report.filledFieldHeight).toBe(report.emptyFieldHeight);
    // The native cancel/decoration suppression rule must be loaded.
    expect(
      report.cancelRules.some((rule) => rule.includes("appearance: none")),
    ).toBe(true);
  });

  test("clears value, emits events and returns focus in a real browser", async ({
    page,
  }) => {
    await gotoCatalog(page);

    await page.evaluate(() => {
      const el = document.createElement("strata-search-field");
      el.id = "sf-probe";
      el.setAttribute("label", "Search");
      el.setAttribute("value", "wiki");
      document.body.appendChild(el);
    });
    const host = page.locator("#sf-probe");
    const clearButton = host.locator(".strata-search-field__clear");
    await expect(clearButton).toBeAttached();

    const events: string[] = [];
    await page.evaluate(() => {
      const el = document.getElementById("sf-probe")!;
      (window as unknown as { __sfEvents: string[] }).__sfEvents = [];
      for (const type of ["strata-input", "strata-change"]) {
        el.addEventListener(type, (e) => {
          (window as unknown as { __sfEvents: string[] }).__sfEvents.push(
            `${type}:${(e as CustomEvent).detail.value}`,
          );
        });
      }
    });

    await clearButton.click();
    await page.waitForTimeout(100);

    await expect(host).toHaveJSProperty("value", "");
    await expect(clearButton).toHaveCount(0);
    const focused = await page.evaluate(() => {
      const el = document.getElementById("sf-probe") as HTMLElement & {
        shadowRoot: ShadowRoot;
      };
      return el.shadowRoot.activeElement?.tagName;
    });
    expect(focused).toBe("INPUT");
    expect(
      await page.evaluate(
        () => (window as unknown as { __sfEvents: string[] }).__sfEvents,
      ),
    ).toEqual(["strata-input:", "strata-change:"]);
  });
});
