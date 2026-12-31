import { test, expect, type Page } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

/**
 * Contract for strata-page-layout: distribution is driven by inline-size
 * container queries (48rem reading / 70rem editorial), never the viewport.
 * Compact stacks article-first; reading adds one rail; editorial shows
 * start · main · end. Empty asides collapse and `sticky` only engages in
 * the wide distribution.
 */

async function gotoCatalog(page: Page) {
  await stubRemoteFonts(page);
  await page.goto("/#/page-layout", { waitUntil: "domcontentloaded" });
  // Ensure the custom element is registered before fixtures are injected.
  await page.waitForFunction(
    () => customElements.get("strata-page-layout") !== undefined,
    undefined,
    { timeout: 15000 },
  );
}

interface FixtureOptions {
  width: number;
  sticky?: boolean;
  start?: boolean;
  end?: boolean;
  tall?: boolean;
}

/** Mounts a fresh page-layout inside a fixed-width wrapper on the page. */
async function mountFixture(page: Page, opts: FixtureOptions) {
  await page.evaluate(
    ({ width, sticky, start, end, tall }) => {
      document.getElementById("pl-fixture")?.remove();
      const wrap = document.createElement("div");
      wrap.id = "pl-fixture";
      wrap.style.width = `${width}px`;
      const toc = start
        ? '<nav slot="aside-start" aria-label="Contenido"><a href="#s1">Sección uno</a><a href="#s2">Sección dos</a></nav>'
        : "";
      const rail = end
        ? '<section slot="aside-end" aria-label="Procedencia"><h2>Procedencia</h2><p>Fuente sintética A</p><p>Fuente sintética B</p></section>'
        : "";
      const body = tall
        ? '<article><h2 id="s1">Sección uno</h2><p>contenido</p><h2 id="s2">Sección dos</h2><div style="height:2400px"></div></article>'
        : "<article><h2 id='s1'>Sección uno</h2><p>contenido</p><h2 id='s2'>Sección dos</h2></article>";
      wrap.innerHTML = `<strata-page-layout ${sticky ? "sticky" : ""}>${toc}${body}${rail}</strata-page-layout>`;
      document.body.appendChild(wrap);
    },
    { ...opts, tall: opts.tall ?? false },
  );
  const layout = page.locator("#pl-fixture strata-page-layout");
  await expect(layout).toBeAttached();
  // Let custom elements upgrade, slots settle and container queries apply.
  await page.waitForTimeout(400);
  return layout;
}

async function rects(page: Page) {
  return page.evaluate(() => {
    const layout = document
      .querySelector("#pl-fixture strata-page-layout")!
      .shadowRoot!.querySelector(".layout")!;
    const out: Record<string, DOMRect> = {};
    for (const name of ["start", "main", "end"]) {
      const el = layout.querySelector(`.${name}`) as HTMLElement;
      out[name] = el.getBoundingClientRect();
    }
    return out;
  });
}

test("compact container stacks article-first regardless of viewport", async ({
  page,
}) => {
  await gotoCatalog(page);
  // Wide viewport (1280px) but a 480px container must stay single-column.
  await mountFixture(page, { width: 480, start: true, end: true });
  const r = await rects(page);
  const wrapWidth = await page
    .locator(`#pl-fixture`)
    .evaluate((el) => el.getBoundingClientRect().width);
  // All three regions share the container width and stack vertically.
  for (const name of ["start", "main", "end"] as const) {
    expect(Math.abs(r[name].width - wrapWidth)).toBeLessThan(2);
  }
  expect(r.main.top).toBeLessThan(r.start.top);
  expect(r.start.top).toBeLessThan(r.end.top);
});

test("reading container pairs the article with one rail and drops the second below", async ({
  page,
}) => {
  await gotoCatalog(page);
  await mountFixture(page, { width: 840, start: true, end: true });
  const r = await rects(page);
  // Start rail and article share the first row.
  expect(Math.abs(r.start.top - r.main.top)).toBeLessThan(4);
  expect(r.start.left).toBeLessThan(r.main.left);
  // End aside is presented as a section after the article, full width.
  expect(r.end.top).toBeGreaterThan(r.main.bottom - 1);
  expect(r.end.width).toBeGreaterThan(r.main.width);
});

test("editorial container renders three differentiated columns", async ({
  page,
}) => {
  await gotoCatalog(page);
  await mountFixture(page, { width: 1240, start: true, end: true });
  const r = await rects(page);
  expect(Math.abs(r.start.top - r.main.top)).toBeLessThan(4);
  expect(Math.abs(r.end.top - r.main.top)).toBeLessThan(4);
  expect(r.start.left).toBeLessThan(r.main.left);
  expect(r.main.left).toBeLessThan(r.end.left);
  // The article keeps its editorial measure (~560px) instead of stretching.
  expect(r.main.width).toBeLessThanOrEqual(580);
  expect(r.end.width).toBeGreaterThanOrEqual(240);
  expect(r.start.width).toBeGreaterThanOrEqual(160);
});

test("single asides still get a rail at reading width", async ({ page }) => {
  await gotoCatalog(page);
  await mountFixture(page, { width: 840, start: true });
  let r = await rects(page);
  expect(Math.abs(r.start.top - r.main.top)).toBeLessThan(4);
  expect(r.start.left).toBeLessThan(r.main.left);
  await mountFixture(page, { width: 840, end: true });
  r = await rects(page);
  expect(Math.abs(r.end.top - r.main.top)).toBeLessThan(4);
  expect(r.main.left).toBeLessThan(r.end.left);
});

test("empty asides collapse without leaving grid gaps", async ({ page }) => {
  await gotoCatalog(page);
  await mountFixture(page, { width: 1240 });
  const metrics = await page.evaluate(() => {
    const layout = document
      .querySelector("#pl-fixture strata-page-layout")!
      .shadowRoot!.querySelector(".layout") as HTMLElement;
    const start = layout.querySelector(".start") as HTMLElement;
    const end = layout.querySelector(".end") as HTMLElement;
    const main = layout.querySelector(".main") as HTMLElement;
    return {
      startDisplay: getComputedStyle(start).display,
      endDisplay: getComputedStyle(end).display,
      layoutBottom: layout.getBoundingClientRect().bottom,
      mainBottom: main.getBoundingClientRect().bottom,
    };
  });
  expect(metrics.startDisplay).toBe("none");
  expect(metrics.endDisplay).toBe("none");
  // No phantom rows: the grid ends where the article ends.
  expect(Math.abs(metrics.layoutBottom - metrics.mainBottom)).toBeLessThan(2);
});

test("sticky engages only in the editorial distribution", async ({ page }) => {
  await gotoCatalog(page);
  await mountFixture(page, {
    width: 1240,
    start: true,
    end: true,
    sticky: true,
    tall: true,
  });
  const stickyPosition = await page.evaluate(() => {
    const layout = document.querySelector(
      "#pl-fixture strata-page-layout",
    )!.shadowRoot!;
    return getComputedStyle(layout.querySelector(".start") as HTMLElement)
      .position;
  });
  expect(stickyPosition).toBe("sticky");
  // Bring the fixture into view, then scroll the document: the rail keeps
  // its offset while the article moves.
  await page.evaluate(() =>
    document.getElementById("pl-fixture")!.scrollIntoView(),
  );
  await page.waitForTimeout(100);
  const railTop = () =>
    page.evaluate(() => {
      const el = document
        .querySelector("#pl-fixture strata-page-layout")!
        .shadowRoot!.querySelector(".start") as HTMLElement;
      return el.getBoundingClientRect().top;
    });
  const before = await railTop();
  await page.evaluate(() => window.scrollBy(0, 500));
  await page.waitForTimeout(100);
  const after = await railTop();
  expect(Math.abs(after - before)).toBeLessThan(40);
  // Narrow container: sticky must not engage.
  await mountFixture(page, { width: 480, start: true, sticky: true });
  const narrow = await page.evaluate(() => {
    const el = document
      .querySelector("#pl-fixture strata-page-layout")!
      .shadowRoot!.querySelector(".start") as HTMLElement;
    return getComputedStyle(el).position;
  });
  expect(narrow).not.toBe("sticky");
});

test("rail surfaces stay subtle and article keeps priority in dark", async ({
  page,
}) => {
  await gotoCatalog(page);
  await page.evaluate(() =>
    document.documentElement.setAttribute("data-theme", "dark"),
  );
  await mountFixture(page, { width: 1240, start: true, end: true });
  const surfaces = await page.evaluate(() => {
    const layout = document.querySelector(
      "#pl-fixture strata-page-layout",
    )!.shadowRoot!;
    const start = layout.querySelector(".start") as HTMLElement;
    const end = layout.querySelector(".end") as HTMLElement;
    const main = layout.querySelector(".main") as HTMLElement;
    return {
      startBg: getComputedStyle(start).backgroundColor,
      endBg: getComputedStyle(end).backgroundColor,
      mainBg: getComputedStyle(main).backgroundColor,
    };
  });
  // Rails are tinted panels; the article body stays unpainted.
  expect(surfaces.startBg).not.toBe(surfaces.mainBg);
  expect(surfaces.endBg).not.toBe(surfaces.mainBg);
  expect(surfaces.startBg).not.toBe(surfaces.endBg);
});
