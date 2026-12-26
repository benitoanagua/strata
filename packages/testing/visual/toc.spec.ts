import { test, expect, type Page } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

/**
 * Contract for strata-toc: an editorial navigation index, not a breadcrumb.
 * Regression coverage for the shared `nav ol` flex/mono leak that collapsed
 * the rail variant and laid the list out as a wrapped row. The rail is a
 * vertical tick minimap whose marks indent with heading depth; the list is
 * a vertical index with hierarchical numbering and an optional progress
 * hairline driven by the same scroll pass.
 */

async function gotoCatalog(page: Page) {
  await stubRemoteFonts(page);
  await page.goto("/#/toc", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(
    () => customElements.get("strata-toc") !== undefined,
    undefined,
    { timeout: 15000 },
  );
}

const ITEMS = JSON.stringify([
  { label: "Introducción", level: 2 },
  { label: "Procedimiento", level: 2 },
  { label: "Verificación", level: 3 },
  { label: "Riesgos", level: 3 },
  { label: "Validación", level: 2 },
  { label: "Conclusión", level: 2 },
]);

async function mount(page: Page, width: number, attrs: string) {
  await page.evaluate(
    ({ width, attrs }) => {
      document.getElementById("toc-fixture")?.remove();
      const wrap = document.createElement("div");
      wrap.id = "toc-fixture";
      wrap.style.width = `${width}px`;
      wrap.style.maxWidth = "100%";
      wrap.style.flex = "0 0 auto";
      wrap.innerHTML = `<strata-toc ${attrs}></strata-toc>`;
      document.querySelector(".preview-stage")!.appendChild(wrap);
    },
    { width, attrs },
  );
  const el = page.locator("#toc-fixture strata-toc");
  await expect(el).toBeAttached();
  await page.waitForFunction((selector) => {
    const node = document.querySelector(selector) as HTMLElement | null;
    return Boolean(node?.shadowRoot?.querySelector("nav ol"));
  }, "#toc-fixture strata-toc");
  await page.waitForTimeout(100);
  return el;
}

async function cleanup(page: Page) {
  await page.locator("#toc-fixture").evaluate((n) => n.remove());
}

for (const theme of ["light", "dark"] as const) {
  test(`list variant stays a vertical index, never a flex row (${theme})`, async ({
    page,
  }) => {
    await gotoCatalog(page);
    await page.locator(".canvas").evaluate((el, t) => {
      el.setAttribute("data-theme", t);
    }, theme);
    const el = await mount(
      page,
      320,
      `items='${ITEMS}' numbered heading="Contenido"`,
    );
    const layout = await el.evaluate((node) => {
      const root = node.shadowRoot!;
      const ol = root.querySelector("nav > ol") as HTMLElement;
      const anchors = [...root.querySelectorAll("nav a")];
      const rects = anchors.map((a) => a.getBoundingClientRect());
      const cs = getComputedStyle(ol);
      return {
        display: cs.display,
        fontFamily: cs.fontFamily,
        tops: rects.map((r) => r.top),
        widths: rects.map((r) => r.width),
      };
    });
    // The shared base rule used to force display:flex + mono on nav ol.
    expect(layout.display).toBe("block");
    expect(layout.fontFamily).not.toContain("mono");
    // Items stack vertically: each link sits below the previous one.
    for (let i = 1; i < layout.tops.length; i++)
      expect(layout.tops[i]).toBeGreaterThan(layout.tops[i - 1]);
    // And they fill the nav width instead of collapsing.
    for (const w of layout.widths) expect(w).toBeGreaterThan(150);
    await cleanup(page);
  });
}

test("rail variant renders real tick marks indented by depth", async ({
  page,
}) => {
  await gotoCatalog(page);
  const el = await mount(page, 320, `items='${ITEMS}' variant="rail"`);
  const rail = await el.evaluate((node) => {
    const root = node.shadowRoot!;
    const host = node as HTMLElement;
    const ticks = [...root.querySelectorAll(".rail a")].map((a) => {
      const r = a.getBoundingClientRect();
      const before = getComputedStyle(a, "::before");
      return {
        aW: r.width,
        aH: r.height,
        tickW: parseFloat(before.width),
        tickLeft: parseFloat(before.left),
        depth: (a as HTMLElement).style.getPropertyValue("--_d"),
      };
    });
    return { hostW: host.getBoundingClientRect().width, ticks };
  });
  expect(rail.ticks).toHaveLength(6);
  expect(rail.hostW).toBeLessThanOrEqual(64);
  for (const t of rail.ticks) {
    expect(t.aW).toBeGreaterThan(30);
    expect(t.tickW).toBeGreaterThanOrEqual(10);
  }
  // Depth indents the mark: level-3 items start further right than level-2.
  const l2 = rail.ticks.filter((t) => t.depth === "0");
  const l3 = rail.ticks.filter((t) => t.depth === "1");
  expect(l3.length).toBeGreaterThan(0);
  expect(l3[0].tickLeft).toBeGreaterThan(l2[0].tickLeft);
  await cleanup(page);
});

test("hierarchical numbering renders 1 / 2 / 2.1 style figures", async ({
  page,
}) => {
  await gotoCatalog(page);
  const el = await mount(
    page,
    320,
    `items='${ITEMS}' numbered heading="Contenido"`,
  );
  const nums = await el.evaluate((node) =>
    [...node.shadowRoot!.querySelectorAll(".num")].map((n) => n.textContent),
  );
  expect(nums).toEqual(["1", "2", "2.1", "2.2", "3", "4"]);
  await cleanup(page);
});

test("collapsible groups expose aria-expanded and hide children", async ({
  page,
}) => {
  await gotoCatalog(page);
  const el = await mount(
    page,
    320,
    `items='${ITEMS}' collapsible heading="Contenido"`,
  );
  const state = await el.evaluate((node) => {
    const root = node.shadowRoot!;
    const btn = root.querySelector<HTMLButtonElement>("button.toggle")!;
    const sub = root.getElementById(btn.getAttribute("aria-controls")!)!;
    return {
      expanded: btn.getAttribute("aria-expanded"),
      hidden: sub.hasAttribute("hidden"),
    };
  });
  expect(state).toEqual({ expanded: "false", hidden: true });
  await cleanup(page);
});

test("progress renders a real progressbar updated by the scroll pass", async ({
  page,
}) => {
  await gotoCatalog(page);
  const el = await mount(
    page,
    320,
    `items='${ITEMS}' numbered progress heading="Contenido"`,
  );
  const bar = await el.evaluate((node) => {
    const b = node.shadowRoot!.querySelector('[role="progressbar"]');
    return b
      ? {
          now: b.getAttribute("aria-valuenow"),
          min: b.getAttribute("aria-valuemin"),
          max: b.getAttribute("aria-valuemax"),
        }
      : null;
  });
  // Manual list without a measurable target falls back to section index.
  expect(bar).not.toBeNull();
  expect(Number(bar!.now)).toBeGreaterThanOrEqual(0);
  expect(Number(bar!.now)).toBeLessThanOrEqual(100);
  expect(bar!.min).toBe("0");
  expect(bar!.max).toBe("100");
  await cleanup(page);
});

test("narrow container never overflows horizontally", async ({ page }) => {
  await gotoCatalog(page);
  const el = await mount(
    page,
    200,
    `items='${ITEMS}' numbered heading="Contenido"`,
  );
  const overflow = await el.evaluate((node) => {
    const host = node as HTMLElement;
    const nav = node.shadowRoot!.querySelector("nav") as HTMLElement;
    return {
      hostScroll: host.scrollWidth,
      hostClient: host.clientWidth,
      navScroll: nav.scrollWidth,
      navClient: nav.clientWidth,
    };
  });
  expect(overflow.hostScroll).toBeLessThanOrEqual(overflow.hostClient + 1);
  expect(overflow.navScroll).toBeLessThanOrEqual(overflow.navClient + 1);
  await cleanup(page);
});
