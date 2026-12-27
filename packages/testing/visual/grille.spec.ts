import { test, expect, type Page } from "@playwright/test";

async function stubRemoteFonts(page: Page) {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) =>
    route.fulfill({ status: 200, contentType: "text/css", body: "" }),
  );
}

async function seedTheme(page: Page, theme: string) {
  await page.addInitScript((value) => {
    document.documentElement.setAttribute("data-theme", value);
  }, theme);
}

/**
 * Injects a standalone grille into the page at a controlled container width
 * (which drives the desktop/mobile breakpoint) and waits for its dividers to
 * render. Returns a locator for the grille host.
 */
async function mountGrille(
  page: Page,
  id: string,
  {
    width,
    desktop = 3,
    mobile = 3,
    gap = "large",
    color = "soft",
    cells = 6,
  }: {
    width: number;
    desktop?: number;
    mobile?: number;
    gap?: "small" | "medium" | "large";
    color?: "soft" | "muted" | "hard";
    cells?: number;
  },
) {
  await page.evaluate(
    ({ id, width, desktop, mobile, gap, color, cells }) => {
      const previous = document.getElementById(id);
      if (previous) previous.remove();
      const wrapper = document.createElement("div");
      wrapper.id = id;
      wrapper.style.cssText = `width:${width}px;max-width:100%;`;
      const grid = document.createElement("strata-grille");
      grid.setAttribute("desktop", String(desktop));
      grid.setAttribute("mobile", String(mobile));
      grid.setAttribute("gap", gap);
      grid.setAttribute("color", color);
      for (let i = 0; i < cells; i += 1) {
        const cell = document.createElement("article");
        cell.style.cssText = "min-height:120px;min-width:140px;";
        cell.innerHTML = `<span style="font:var(--strata-type-label-small) var(--strata-font-mono)">C${i + 1}</span>`;
        grid.appendChild(cell);
      }
      wrapper.appendChild(grid);
      document.body.appendChild(wrapper);
    },
    { id, width, desktop, mobile, gap, color, cells },
  );
  const host = page.locator(`#${id} strata-grille`);
  await host.waitFor({ state: "visible" });
  // Wait for the resize-driven divider geometry to be computed.
  await page.waitForFunction(
    (id) => {
      const host = document.getElementById(id)?.querySelector("strata-grille");
      return (
        host?.shadowRoot?.querySelectorAll(".strata-grille__divider")?.length ??
        0 > 0
      );
    },
    id,
    { timeout: 15000 },
  );
  await page.waitForTimeout(200);
  return host;
}

/** Reads computed divider metrics from a grille's shadow root. */
async function dividerMetrics(page: Page, id: string) {
  return page.locator(`#${id} strata-grille`).evaluate((host) => {
    const root = (host as HTMLElement).shadowRoot!;
    const dividers = Array.from(
      root.querySelectorAll<HTMLElement>(".strata-grille__divider"),
    );
    return {
      count: dividers.length,
      vertical: dividers.filter((d) =>
        d.classList.contains("strata-grille__divider--vertical"),
      ).length,
      horizontal: dividers.filter((d) =>
        d.classList.contains("strata-grille__divider--horizontal"),
      ).length,
      dividers: dividers.map((d) => {
        const s = getComputedStyle(d);
        const kind = d.classList.contains("strata-grille__divider--vertical")
          ? "vertical"
          : "horizontal";
        return {
          kind,
          // The thickness of a vertical rule is its width; of a horizontal
          // rule, its height.
          thickness: kind === "vertical" ? s.width : s.height,
          position: kind === "vertical" ? s.left : s.top,
          backgroundColor: s.backgroundColor,
        };
      }),
      dividerColorVar: root
        .querySelector(".strata-grille__container")
        ?.style.getPropertyValue("--strata-grille-divider"),
      gapVar: root
        .querySelector(".strata-grille__container")
        ?.style.getPropertyValue("--strata-grille-gap"),
    };
  });
}

function isIntegerPx(value: string): boolean {
  const num = parseFloat(value);
  return Number.isFinite(num) && Number.isInteger(num);
}

test.describe("Grille divider weight normalization", () => {
  const THEMES = ["light", "dark"] as const;

  for (const theme of THEMES) {
    test.describe(`theme: ${theme}`, () => {
      test.beforeEach(async ({ page }) => {
        await stubRemoteFonts(page);
        await seedTheme(page, theme);
        await page.goto("/", { waitUntil: "domcontentloaded" });
      });

      test("desktop columns render crisp 1px dividers at integer positions", async ({
        page,
      }) => {
        const id = `grille-desktop-${theme}`;
        await mountGrille(page, id, { width: 800, desktop: 3, cells: 6 });
        const m = await dividerMetrics(page, id);
        // 6 cells in 3 columns → 2 rows: vertical = 2 rows × 2 gaps = 4,
        // horizontal = 1 row boundary × 3 columns = 3.
        expect(m.count).toBe(7);
        expect(m.vertical).toBe(4);
        expect(m.horizontal).toBe(3);
        for (const d of m.dividers) {
          expect(d.thickness).toBe("1px");
          expect(isIntegerPx(d.position)).toBe(true);
          // Resolved to an opaque color, never transparent.
          expect(d.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
        }
        await page.locator(`#${id}`).screenshot();
      });

      test("mobile breakpoint renders crisp 1px dividers", async ({ page }) => {
        const id = `grille-mobile-${theme}`;
        await mountGrille(page, id, { width: 400, mobile: 2, cells: 6 });
        const m = await dividerMetrics(page, id);
        // 6 cells in 2 mobile columns → 3 rows: vertical = 3 × 1 = 3,
        // horizontal = 2 boundaries × 2 columns = 4.
        expect(m.count).toBe(7);
        expect(m.vertical).toBe(3);
        expect(m.horizontal).toBe(4);
        for (const d of m.dividers) {
          expect(d.thickness).toBe("1px");
          expect(isIntegerPx(d.position)).toBe(true);
          expect(d.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
        }
        await page.locator(`#${id}`).screenshot();
      });

      test("single column renders only horizontal dividers at 1px", async ({
        page,
      }) => {
        const id = `grille-onecol-${theme}`;
        await mountGrille(page, id, { width: 800, desktop: 1, cells: 4 });
        const m = await dividerMetrics(page, id);
        expect(m.count).toBe(3);
        expect(m.vertical).toBe(0);
        expect(m.horizontal).toBe(3);
        for (const d of m.dividers) {
          expect(d.thickness).toBe("1px");
        }
        await page.locator(`#${id}`).screenshot();
      });

      test("gap controls spacing, never divider thickness", async ({
        page,
      }) => {
        for (const gap of ["small", "medium", "large"] as const) {
          const id = `grille-gap-${gap}-${theme}`;
          await mountGrille(page, id, {
            width: 800,
            desktop: 2,
            cells: 4,
            gap,
          });
          const m = await dividerMetrics(page, id);
          // 4 cells in 2 columns → 2 rows: 2 vertical + 2 horizontal = 4.
          expect(m.count).toBe(4);
          for (const d of m.dividers) {
            expect(d.thickness).toBe("1px");
          }
          await page.locator(`#${id}`).screenshot();
        }
      });

      test("divider color changes only the tone, never the thickness", async ({
        page,
      }) => {
        const expectedVar: Record<string, string> = {
          soft: "var(--strata-color-border-subtle)",
          muted: "var(--strata-color-border-strong)",
          hard: "var(--strata-color-text-primary)",
        };
        for (const color of ["soft", "muted", "hard"] as const) {
          const id = `grille-color-${color}-${theme}`;
          await mountGrille(page, id, {
            width: 800,
            desktop: 2,
            cells: 4,
            color,
          });
          const m = await dividerMetrics(page, id);
          expect(m.dividerColorVar).toBe(expectedVar[color]);
          expect(m.count).toBe(4);
          for (const d of m.dividers) {
            expect(d.thickness).toBe("1px");
            expect(d.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
          }
          await page.locator(`#${id}`).screenshot();
        }
      });

      test("no divider exceeds 1px at row/column intersections", async ({
        page,
      }) => {
        // 4 columns × 2 rows exercises vertical dividers in four-column
        // compositions and intersections between every row/column boundary.
        const id = `grille-intersections-${theme}`;
        await mountGrille(page, id, { width: 1000, desktop: 4, cells: 8 });
        const m = await dividerMetrics(page, id);
        // 8 cells in 4 columns → 2 rows: vertical = 2 rows × 3 gaps = 6,
        // horizontal = 1 boundary × 4 columns = 4. Total 10.
        expect(m.count).toBe(10);
        expect(m.vertical).toBe(6);
        expect(m.horizontal).toBe(4);
        for (const d of m.dividers) {
          expect(d.thickness).toBe("1px");
          expect(isIntegerPx(d.position)).toBe(true);
        }
        await page.locator(`#${id}`).screenshot();
      });
    });
  }
});
