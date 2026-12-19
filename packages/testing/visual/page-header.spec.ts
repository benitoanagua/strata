import { test, expect } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";
import { knowledgeBase } from "../../../apps/catalog/src/lib/demo-data";

const { articles } = knowledgeBase;

test.beforeEach(async ({ page }) => {
  await stubRemoteFonts(page);
});

test.describe("strata-page-header catalog preview", () => {
  test("spans the full preview width with actions at the far right", async ({
    page,
  }) => {
    await page.goto("/#/page-header", { waitUntil: "domcontentloaded" });
    const header = page.locator(".preview-stage strata-page-header");
    await expect(header).toBeVisible();

    const metrics = await header.evaluate((el) => {
      const stage = el.closest(".preview-stage") as HTMLElement;
      const stageBox = stage.getBoundingClientRect();
      const style = getComputedStyle(stage);
      const contentWidth =
        stageBox.width -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight);
      const headerBox = el.getBoundingClientRect();
      const actions = el.shadowRoot!.querySelector(
        ".strata-page-header__actions",
      ) as HTMLElement;
      const actionsBox = actions.getBoundingClientRect();
      return {
        headerWidth: headerBox.width,
        contentWidth,
        actionsRight: actionsBox.right,
        headerRight: headerBox.right,
      };
    });

    expect(metrics.headerWidth).toBeGreaterThan(metrics.contentWidth * 0.9);
    // Actions hug the right edge of the header, not the title block.
    expect(metrics.headerRight - metrics.actionsRight).toBeLessThan(24);
  });

  test("composes breadcrumb, fixture title, meta and a primary action", async ({
    page,
  }) => {
    await page.goto("/#/page-header", { waitUntil: "domcontentloaded" });
    const header = page.locator(".preview-stage strata-page-header");
    await expect(header).toBeVisible();

    const result = await header.evaluate((el) => {
      const breadcrumb = el.querySelector(
        'strata-breadcrumb[slot="breadcrumb"]',
      ) as HTMLElement;
      const shadow = el.shadowRoot!;
      // The `items` attribute renders the list inside the breadcrumb's own
      // shadow root; light-DOM <ol> only exists for the SSR path.
      const list =
        breadcrumb.shadowRoot?.querySelector("ol") ??
        breadcrumb.querySelector("ol");
      const labels = [...(list?.querySelectorAll("li") ?? [])].map((li) => {
        const clone = li.cloneNode(true) as HTMLElement;
        clone
          .querySelectorAll('[aria-hidden="true"]')
          .forEach((s) => s.remove());
        return clone.textContent?.trim();
      });
      const current = list?.querySelector("[aria-current='page']");
      const heading = shadow.querySelector("h1")?.textContent?.trim();
      const meta = el.querySelector('strata-meta[slot="meta"]');
      const action = el.querySelector(
        'strata-button[slot="actions"]',
      ) as HTMLElement & { label?: string };
      return {
        labels,
        currentText: current?.textContent?.trim(),
        separatorCount: list?.querySelectorAll('span[aria-hidden="true"]')
          .length,
        heading,
        metaItems: meta?.getAttribute("items") ?? "",
        actionLabel: action?.label,
      };
    });

    expect(result.labels).toEqual(["Inicio", "Biblioteca", "Artículo"]);
    expect(result.currentText).toBe("Artículo");
    expect(result.separatorCount).toBe(2);
    expect(result.heading).toBe(articles[0].title);
    expect(result.metaItems.length).toBeGreaterThan(0);
    expect(result.actionLabel).toBe("Nuevo artículo");
  });

  test("actions wrap below the title block on narrow widths", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 420, height: 800 });
    await page.goto("/#/page-header", { waitUntil: "domcontentloaded" });
    const header = page.locator(".preview-stage strata-page-header");
    await expect(header).toBeVisible();

    const stacked = await header.evaluate((el) => {
      const shadow = el.shadowRoot!;
      const copy = shadow.querySelector(
        ".strata-page-header__copy",
      ) as HTMLElement;
      const actions = shadow.querySelector(
        ".strata-page-header__actions",
      ) as HTMLElement;
      return {
        copyBottom: copy.getBoundingClientRect().bottom,
        actionsTop: actions.getBoundingClientRect().top,
        rowDirection: getComputedStyle(
          shadow.querySelector(".strata-page-header__row")!,
        ).flexDirection,
      };
    });

    expect(stacked.rowDirection).toBe("column");
    expect(stacked.actionsTop).toBeGreaterThanOrEqual(stacked.copyBottom - 1);
  });
});
