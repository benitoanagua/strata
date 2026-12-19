import { test, expect, type Page } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

interface MountOptions {
  orientation?: "horizontal" | "vertical";
  divider?: boolean;
  width?: number;
}

interface Measurements {
  hostWidth: number;
  dlDisplay: string;
  dlColumns: string;
  firstDt: { top: number; left: number; right: number };
  firstDd: { top: number; left: number; right: number; width: number };
  secondDtLeft: number;
  badgeBox: { width: number; height: number } | null;
  lastDdBorderBottom: string;
  firstDdBorderBottom: string;
  firstDtBorderBottom: string;
  emptyDash: string;
  emptyLabel: string;
  termCount: number;
  uniqueTerms: number;
  hostScrollWidth: number;
  hostClientWidth: number;
}

async function mount(page: Page, options: MountOptions = {}) {
  await page.goto("/");
  return page.evaluate(async (opts) => {
    document.body.innerHTML = "";
    const host = document.createElement("strata-description-list");
    host.setAttribute("label", "Ficha del artículo");
    if (opts.orientation) host.setAttribute("orientation", opts.orientation);
    if (opts.divider) host.setAttribute("divider", "");
    host.style.width = `${opts.width ?? 480}px`;
    host.innerHTML = `
      <div><dt>Autor</dt><dd>Ana Beltrán</dd></div>
      <div><dt>Estado</dt><dd><strata-badge tone="success" label="Publicado"></strata-badge></dd></div>
      <div><dt>Licencia</dt><dd></dd></div>
      <div><dt>Enlace</dt><dd><a href="#">Ver artículo</a></dd></div>`;
    document.body.appendChild(host);
    await customElements.whenDefined("strata-description-list");
    await (host as HTMLElement & { updateComplete: Promise<unknown> })
      .updateComplete;

    const dl = host.shadowRoot!.querySelector("dl")!;
    const dts = [...host.querySelectorAll("dt")];
    const dds = [...host.querySelectorAll("dd")];
    const rect = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { top: r.top, left: r.left, right: r.right, width: r.width };
    };
    const badge = host.querySelector("strata-badge");
    const badgeRect = badge?.getBoundingClientRect();
    const emptyDd = dds.find(
      (dd) => dd.childElementCount === 0 && !dd.textContent?.trim(),
    );
    return {
      hostWidth: host.getBoundingClientRect().width,
      dlDisplay: getComputedStyle(dl).display,
      dlColumns: getComputedStyle(dl).gridTemplateColumns,
      firstDt: rect(dts[0]),
      firstDd: rect(dds[0]),
      secondDtLeft: rect(dts[1]).left,
      badgeBox: badgeRect
        ? { width: badgeRect.width, height: badgeRect.height }
        : null,
      lastDdBorderBottom: getComputedStyle(dds[dds.length - 1])
        .borderBottomWidth,
      firstDdBorderBottom: getComputedStyle(dds[0]).borderBottomWidth,
      firstDtBorderBottom: getComputedStyle(dts[0]).borderBottomWidth,
      emptyDash: emptyDd ? getComputedStyle(emptyDd, "::before").content : "",
      emptyLabel: emptyDd ? getComputedStyle(emptyDd, "::after").content : "",
      termCount: dts.length,
      uniqueTerms: new Set(dts.map((dt) => dt.textContent)).size,
      hostScrollWidth: host.scrollWidth,
      hostClientWidth: host.clientWidth,
    } satisfies Measurements;
  }, options);
}

test.beforeEach(async ({ page }) => {
  await stubRemoteFonts(page);
});

test.describe("strata-description-list layout", () => {
  test("renders two aligned columns when the container has room", async ({
    page,
  }) => {
    const m = await mount(page, { width: 560 });
    expect(m.dlDisplay).toBe("grid");
    // Two column tracks resolved by the grid.
    expect(m.dlColumns.split(" ").length).toBe(2);
    // Term left of value, on the same row.
    expect(m.firstDd.left).toBeGreaterThan(m.firstDt.left);
    expect(Math.abs(m.firstDd.top - m.firstDt.top)).toBeLessThan(4);
    // Column alignment holds across records.
    expect(m.secondDtLeft).toBe(m.firstDt.left);
    // The badge keeps its natural single-line size.
    expect(m.badgeBox?.height).toBeLessThan(34);
  });

  test("stacks term above value in a narrow container at any viewport", async ({
    page,
  }) => {
    // Same desktop viewport, narrow container: the container — not the
    // window — decides the presentation.
    const m = await mount(page, { width: 320 });
    expect(m.dlColumns.split(" ").length).toBe(1);
    expect(m.firstDd.top).toBeGreaterThan(m.firstDt.top);
    expect(Math.abs(m.firstDd.left - m.firstDt.left)).toBeLessThan(2);
    expect(m.badgeBox?.height).toBeLessThan(34);
  });

  test("fills its container instead of shrink-wrapping", async ({ page }) => {
    const m = await mount(page, { orientation: "vertical", width: 320 });
    expect(m.hostWidth).toBe(320);
  });

  test("orientation=vertical stacks term above value at desktop width", async ({
    page,
  }) => {
    const m = await mount(page, { orientation: "vertical", width: 560 });
    expect(m.dlDisplay).toBe("block");
    expect(m.firstDd.top).toBeGreaterThan(m.firstDt.top);
    expect(Math.abs(m.firstDd.left - m.firstDt.left)).toBeLessThan(2);
  });

  test("divider draws a hairline under each record but not the last", async ({
    page,
  }) => {
    const m = await mount(page, { divider: true, width: 560 });
    expect(m.firstDdBorderBottom).toBe("1px");
    expect(m.firstDtBorderBottom).toBe("1px");
    expect(m.lastDdBorderBottom).toBe("0px");
  });

  test("divider in a narrow container rules under the value only", async ({
    page,
  }) => {
    const m = await mount(page, { divider: true, width: 320 });
    expect(m.firstDdBorderBottom).toBe("1px");
    expect(m.firstDtBorderBottom).toBe("0px");
    expect(m.lastDdBorderBottom).toBe("0px");
  });

  test("empty values render an accessible em dash", async ({ page }) => {
    const m = await mount(page, { width: 560 });
    expect(m.emptyDash).toContain("—");
  });

  test("empty values carry a visually-hidden label for screen readers", async ({
    page,
  }) => {
    const m = await mount(page, { width: 560 });
    expect(m.emptyLabel).toContain("Sin valor");
  });

  test("each term renders exactly once inside its own row", async ({
    page,
  }) => {
    const m = await mount(page, { divider: true, width: 560 });
    expect(m.termCount).toBe(4);
    expect(m.uniqueTerms).toBe(4);
    const rows = await page.evaluate(() =>
      [...document.querySelectorAll("strata-description-list > div")].map(
        (row) => ({
          dts: row.querySelectorAll(":scope > dt").length,
          dds: row.querySelectorAll(":scope > dd").length,
        }),
      ),
    );
    expect(rows).toHaveLength(4);
    for (const row of rows) {
      expect(row.dts).toBe(1);
      expect(row.dds).toBe(1);
    }
  });

  test("long values wrap without horizontal overflow", async ({ page }) => {
    const m = await mount(page, { width: 560 });
    expect(m.hostScrollWidth).toBeLessThanOrEqual(m.hostClientWidth + 1);
  });
});
