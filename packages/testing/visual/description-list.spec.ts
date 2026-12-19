import { test, expect, type Page } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

const ROWS = `
  <div><dt>Autor</dt><dd>Ana Beltrán</dd></div>
  <div><dt>Estado</dt><dd>Publicada</dd></div>
  <div><dt>Licencia</dt><dd></dd></div>
  <div><dt>Enlace</dt><dd><a href="#">Ver artículo</a></dd></div>
`;

interface MountOptions {
  variant?: "horizontal" | "vertical";
  divider?: boolean;
  longValue?: boolean;
}

interface Measurements {
  dlDisplay: string;
  dlColumns: string;
  firstDt: { top: number; left: number; right: number };
  firstDd: { top: number; left: number; right: number };
  secondDtLeft: number;
  lastDdBorderBottom: string;
  firstDdBorderBottom: string;
  firstDtBorderBottom: string;
  emptyDash: string;
  hostScrollWidth: number;
  hostClientWidth: number;
}

async function mount(page: Page, options: MountOptions = {}) {
  await page.goto("/");
  return page.evaluate(async (opts) => {
    document.body.innerHTML = "";
    const host = document.createElement("strata-description-list");
    host.setAttribute("label", "Ficha del artículo");
    if (opts.variant) host.setAttribute("variant", opts.variant);
    if (opts.divider) host.setAttribute("divider", "");
    host.style.width = "480px";
    host.innerHTML = opts.longValue
      ? `
        <div><dt>Autor</dt><dd>Ana Beltrán</dd></div>
        <div><dt>Resumen</dt><dd>Un texto editorial deliberadamente largo que debe fluir dentro de la columna de valores sin provocar desplazamiento horizontal ni romper la alineación de las filas.</dd></div>
        <div><dt>Licencia</dt><dd></dd></div>`
      : `
        <div><dt>Autor</dt><dd>Ana Beltrán</dd></div>
        <div><dt>Estado</dt><dd>Publicada</dd></div>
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
      return { top: r.top, left: r.left, right: r.right };
    };
    const emptyDd = dds.find((dd) => dd.textContent?.trim() === "");
    return {
      dlDisplay: getComputedStyle(dl).display,
      dlColumns: getComputedStyle(dl).gridTemplateColumns,
      firstDt: rect(dts[0]),
      firstDd: rect(dds[0]),
      secondDtLeft: rect(dts[1]).left,
      lastDdBorderBottom: getComputedStyle(dds[dds.length - 1])
        .borderBottomWidth,
      firstDdBorderBottom: getComputedStyle(dds[0]).borderBottomWidth,
      firstDtBorderBottom: getComputedStyle(dts[0]).borderBottomWidth,
      emptyDash: emptyDd ? getComputedStyle(emptyDd, "::before").content : "",
      hostScrollWidth: host.scrollWidth,
      hostClientWidth: host.clientWidth,
    } satisfies Measurements;
  }, options);
}

test.beforeEach(async ({ page }) => {
  await stubRemoteFonts(page);
});

test.describe("strata-description-list layout", () => {
  test("renders two aligned columns from 720px up", async ({ page }) => {
    const m = await mount(page);
    expect(m.dlDisplay).toBe("grid");
    // Two column tracks resolved by the grid.
    expect(m.dlColumns.split(" ").length).toBe(2);
    // Term left of value, on the same row.
    expect(m.firstDd.left).toBeGreaterThan(m.firstDt.left);
    expect(Math.abs(m.firstDd.top - m.firstDt.top)).toBeLessThan(4);
    // Column alignment holds across records.
    expect(m.secondDtLeft).toBe(m.firstDt.left);
  });

  test("stacks term above value below 720px", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const m = await mount(page);
    expect(m.firstDd.top).toBeGreaterThan(m.firstDt.top);
    expect(Math.abs(m.firstDd.left - m.firstDt.left)).toBeLessThan(2);
  });

  test("variant=vertical stacks term above value at desktop width", async ({
    page,
  }) => {
    const m = await mount(page, { variant: "vertical" });
    expect(m.firstDd.top).toBeGreaterThan(m.firstDt.top);
    expect(Math.abs(m.firstDd.left - m.firstDt.left)).toBeLessThan(2);
  });

  test("divider draws a hairline under each record but not the last", async ({
    page,
  }) => {
    const m = await mount(page, { divider: true });
    expect(m.firstDdBorderBottom).toBe("1px");
    expect(m.firstDtBorderBottom).toBe("1px");
    expect(m.lastDdBorderBottom).toBe("0px");
  });

  test("divider on mobile rules under the value only", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const m = await mount(page, { divider: true });
    expect(m.firstDdBorderBottom).toBe("1px");
    expect(m.firstDtBorderBottom).toBe("0px");
    expect(m.lastDdBorderBottom).toBe("0px");
  });

  test("empty values render an accessible em dash", async ({ page }) => {
    const m = await mount(page);
    expect(m.emptyDash).toContain("—");
  });

  test("long values wrap without horizontal overflow", async ({ page }) => {
    const m = await mount(page, { longValue: true });
    expect(m.hostScrollWidth).toBeLessThanOrEqual(m.hostClientWidth + 1);
  });
});
