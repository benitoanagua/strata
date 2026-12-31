import { test, expect, type Page } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

/**
 * Contract for strata-correction: an editorial transparency record, not an
 * alert. The before/after comparison is driven by an inline-size container
 * query on the component's own wrapper — it stacks in narrow hosts and sits
 * side by side when the host gives it room. Optional regions (comparison,
 * reference footer) collapse entirely when their slots stay empty.
 */

async function gotoCatalog(page: Page) {
  await stubRemoteFonts(page);
  await page.goto("/#/correction", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(
    () => customElements.get("strata-correction") !== undefined,
    undefined,
    { timeout: 15000 },
  );
}

const COMPARE_INNER =
  "<p>Se rectificó la fecha de publicación.</p>" +
  '<span slot="previous">Fecha de publicación: 12 de marzo.</span>' +
  '<span slot="corrected">Fecha de publicación: 14 de marzo.</span>';

async function mount(page: Page, width: number, inner: string, attrs = "") {
  await page.evaluate(
    ({ width, inner, attrs }) => {
      document.getElementById("cx-fixture")?.remove();
      const wrap = document.createElement("div");
      wrap.id = "cx-fixture";
      wrap.style.width = `${width}px`;
      wrap.style.maxWidth = "100%";
      // The stage is a flex row: without flex:none the fixture shrinks below
      // its declared width and container queries measure the wrong size.
      wrap.style.flex = "0 0 auto";
      wrap.innerHTML = `<strata-correction ${attrs}>${inner}</strata-correction>`;
      document.querySelector(".preview-stage")!.appendChild(wrap);
    },
    { width, inner, attrs },
  );
  const el = page.locator("#cx-fixture strata-correction");
  await expect(el).toBeAttached();
  // Wait for first render AND slotchange-driven state to settle: named-slot
  // regions only unhide after the slotchange → @state → re-render cycle.
  await page.waitForFunction((selector) => {
    const node = document.querySelector(selector) as HTMLElement | null;
    return Boolean(node?.shadowRoot?.querySelector(".panel"));
  }, "#cx-fixture strata-correction");
  await page.waitForTimeout(150);
  return el;
}

async function cleanup(page: Page) {
  await page.locator("#cx-fixture").evaluate((n) => n.remove());
}

for (const theme of ["light", "dark"] as const) {
  test(`before/after record follows the container, not the viewport (${theme})`, async ({
    page,
  }) => {
    await gotoCatalog(page);
    await page.locator(".canvas").evaluate((el, t) => {
      el.setAttribute("data-theme", t);
    }, theme);

    const narrow = await mount(page, 320, COMPARE_INNER);
    // Slot regions unhide asynchronously via slotchange; wait for both items.
    await expect(
      narrow.locator(".compare-item--corrected"),
    ).not.toHaveAttribute("hidden", /.*/);
    await page.waitForTimeout(100);
    const stacked = await narrow.evaluate((el) => {
      const items = [
        ...el.shadowRoot!.querySelectorAll(".compare-item"),
      ] as HTMLElement[];
      return items.map((n) => {
        const r = n.getBoundingClientRect();
        return { top: r.top, left: r.left, width: r.width };
      });
    });
    expect(stacked).toHaveLength(2);
    // Narrow: the corrected value sits BELOW the previous one, same column.
    expect(stacked[1].top).toBeGreaterThan(stacked[0].top + 8);
    expect(Math.abs(stacked[1].left - stacked[0].left)).toBeLessThan(4);

    await cleanup(page);
    const wide = await mount(page, 760, COMPARE_INNER);
    await expect(wide.locator(".compare-item--corrected")).not.toHaveAttribute(
      "hidden",
      /.*/,
    );
    await page.waitForTimeout(100);
    const split = await wide.evaluate((el) => {
      const items = [
        ...el.shadowRoot!.querySelectorAll(".compare-item"),
      ] as HTMLElement[];
      return items.map((n) => {
        const r = n.getBoundingClientRect();
        return { top: r.top, left: r.left, width: r.width };
      });
    });
    // Wide: side by side on the same row.
    expect(Math.abs(split[1].top - split[0].top)).toBeLessThan(4);
    expect(split[1].left).toBeGreaterThan(split[0].left + split[0].width);
    await cleanup(page);
  });
}

test("host claims the full width offered by a shrink-to-fit stage", async ({
  page,
}) => {
  await gotoCatalog(page);
  // Regression: container-type:inline-size gives the inner wrapper zero
  // intrinsic width; inside the catalog's centered flex stage the host used
  // to collapse to its padding (~34px). It must now fill the stage.
  // Mount the host directly inside a centered flex stage — exactly how the
  // Quick View card stage lays out its single child.
  await page.evaluate(() => {
    document.getElementById("cx-fill")?.remove();
    const stage = document.createElement("div");
    stage.id = "cx-fill-stage";
    stage.style.cssText =
      "display:flex;align-items:center;justify-content:center;width:480px;padding:24px 12px;box-sizing:border-box";
    const el = document.createElement("strata-correction");
    el.id = "cx-fill";
    el.innerHTML = "<p>Texto.</p>";
    stage.appendChild(el);
    document.body.appendChild(stage);
  });
  const widths = await page.evaluate(() => {
    const stage = document.getElementById("cx-fill-stage")!;
    const host = document.getElementById("cx-fill") as HTMLElement;
    const panel = host.shadowRoot!.querySelector(".panel") as HTMLElement;
    const corr = host.shadowRoot!.querySelector(".correction") as HTMLElement;
    return {
      stage: stage.clientWidth,
      host: host.getBoundingClientRect().width,
      corr: corr.getBoundingClientRect().width,
      panel: panel.getBoundingClientRect().width,
    };
  });
  // Stage padding is 12px each side; the record fills the content box.
  expect(widths.host).toBeGreaterThan(widths.stage - 40);
  expect(widths.corr).toBeCloseTo(widths.host, 0);
  expect(widths.panel).toBeCloseTo(widths.host, 0);
  await page.locator("#cx-fill-stage").evaluate((n) => n.remove());
});

test("optional regions collapse when their slots stay empty", async ({
  page,
}) => {
  await gotoCatalog(page);
  const el = await mount(page, 560, "<p>Rectificación sencilla.</p>");
  const state = await el.evaluate((node) => {
    const root = node.shadowRoot!;
    return {
      compareHidden: root.querySelector(".compare")!.hasAttribute("hidden"),
      footHidden: root.querySelector(".foot")!.hasAttribute("hidden"),
    };
  });
  expect(state).toEqual({ compareHidden: true, footHidden: true });

  await cleanup(page);
  const linked = await mount(
    page,
    560,
    "<p>Texto.</p>",
    'href="/wiki/articulo"',
  );
  const foot = await linked.evaluate((node) => {
    const root = node.shadowRoot!;
    const foot = root.querySelector(".foot")!;
    return {
      hidden: foot.hasAttribute("hidden"),
      text: foot.textContent,
    };
  });
  expect(foot.hidden).toBe(false);
  expect(foot.text).toContain("View affected content");
  await cleanup(page);
});

test("compact container never overflows horizontally", async ({ page }) => {
  await gotoCatalog(page);
  const el = await mount(
    page,
    240,
    "<p>Texto.</p>" +
      '<span slot="corrected">UnaDatosSinSepararExtremadamenteLargaQueDeberiaRomperseSinScrollHorizontal</span>',
  );
  const overflow = await el.evaluate((node) => {
    const root = node.shadowRoot!;
    const panel = root.querySelector(".panel") as HTMLElement;
    return {
      scroll: panel.scrollWidth,
      client: panel.clientWidth,
      hostScroll: (node as HTMLElement).scrollWidth,
      hostClient: (node as HTMLElement).clientWidth,
    };
  });
  expect(overflow.scroll).toBeLessThanOrEqual(overflow.client + 1);
  expect(overflow.hostScroll).toBeLessThanOrEqual(overflow.hostClient + 1);
  await cleanup(page);
});

test("carries the shared warning StatusIndicator, decorative only", async ({
  page,
}) => {
  await gotoCatalog(page);
  const el = await mount(page, 560, "<p>Texto.</p>");
  const mark = await el.evaluate((node) => {
    const ind = node.shadowRoot!.querySelector(
      ".strata-status-indicator",
    ) as HTMLElement | null;
    if (!ind) return null;
    const style = getComputedStyle(ind);
    return {
      status: ind.getAttribute("data-status"),
      ariaHidden: ind.getAttribute("aria-hidden"),
      clip: style.clipPath,
      box: ind.getBoundingClientRect().width,
    };
  });
  expect(mark).not.toBeNull();
  expect(mark!.status).toBe("warning");
  expect(mark!.ariaHidden).toBe("true");
  // Triangle geometry from the shared primitive.
  expect(mark!.clip).toContain("polygon");
  expect(mark!.box).toBeGreaterThanOrEqual(8);
  await cleanup(page);
});
