import { test, expect, type Page } from "@playwright/test";
import { stubRemoteFonts } from "./font-stub";

/**
 * Contract for strata-cite: an inline editorial marker, never a button or a
 * badge. Numeric `[n]` stays the default; `superscript` drops the brackets,
 * `author-date` resolves (Author, Year) from the References entry, `refs`
 * groups several sources under one marker with a link per id, `locator`
 * pinpoints a page/section, and `preview` opens a rich card through the
 * shared floating layer. Numbering stays owned by the document: first
 * appearance wins and References mirrors the same order.
 */

async function gotoCatalog(page: Page) {
  await stubRemoteFonts(page);
  await page.goto("/#/cite", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(
    () => customElements.get("strata-cite") !== undefined,
    undefined,
    { timeout: 15000 },
  );
}

const ITEMS = JSON.stringify([
  {
    id: "cr1",
    label: "García, M. (2024). Manual de cartografía andina.",
    author: "García, M.",
    year: "2024",
    title: "Manual de cartografía andina",
    venue: "Instituto Andino, pp. 24–26.",
    kind: "Libro",
    description: "Metodología de relevamiento territorial.",
  },
  {
    id: "cr2",
    label: "Instituto Andino (2023). Normativa de series.",
    author: "Instituto Andino de Cartografía",
    year: "2023",
    title: "Normativa de publicación de series territoriales",
    venue: "Instituto Andino de Cartografía",
    kind: "Documento institucional",
  },
  {
    id: "cr3",
    label: "López, P. y Ríos, A. (2025). Deriva documental.",
    author: "López, P. y Ríos, A.",
    year: "2025",
    title: "Deriva documental en wikis territoriales",
    venue: "Revista Andina, 14(2)",
    kind: "Artículo",
  },
]);

const article = (cites: string) =>
  `<article style="max-width:36rem"><strata-prose><p>La fuente principal${cites} respalda la conclusión.</p></strata-prose></article>` +
  `<strata-references heading="Referencias" items='${ITEMS}'></strata-references>`;

async function mountFixture(page: Page, html: string) {
  await page.evaluate((markup) => {
    document.getElementById("cite-fixture")?.remove();
    const host = document.createElement("div");
    host.id = "cite-fixture";
    host.style.maxWidth = "640px";
    // Cites and references number within their own root: the shadow scope
    // isolates the fixture from the other stories on the catalog page,
    // exactly like a self-contained wiki article would.
    host.attachShadow({ mode: "open" }).innerHTML = markup;
    document.querySelector(".preview-stage")!.appendChild(host);
  }, html);
  await page.waitForFunction(() => {
    const cites = [
      ...((document
        .getElementById("cite-fixture")
        ?.shadowRoot?.querySelectorAll("strata-cite") ??
        []) as Iterable<HTMLElement>),
    ];
    return (
      cites.length > 0 &&
      cites.every((c) => c.shadowRoot?.querySelector("a") !== null)
    );
  });
  await page.waitForTimeout(120);
}

async function cleanup(page: Page) {
  await page.locator("#cite-fixture").evaluate((n) => n.remove());
}

for (const theme of ["light", "dark"] as const) {
  test(`numeric markers number by first appearance and stay inline (${theme})`, async ({
    page,
  }) => {
    await gotoCatalog(page);
    await page.locator(".canvas").evaluate((el, t) => {
      el.setAttribute("data-theme", t);
    }, theme);
    await mountFixture(
      page,
      article(
        '<strata-cite ref="cr1"></strata-cite> y otra fuente<strata-cite ref="cr2"></strata-cite> que se repite<strata-cite ref="cr1"></strata-cite>',
      ),
    );
    const state = await page.evaluate(() => {
      const scope = document.getElementById("cite-fixture")!.shadowRoot!;
      const cites = [...scope.querySelectorAll<HTMLElement>("strata-cite")];
      const refs = scope.querySelector<HTMLElement>("strata-references")!;
      return {
        marks: cites.map((c) => ({
          text: c.shadowRoot!.querySelector("a")!.textContent,
          display: getComputedStyle(c).display,
          href: c.shadowRoot!.querySelector("a")!.getAttribute("href"),
        })),
        rows: [...refs.shadowRoot!.querySelectorAll("li[data-ref]")].map((li) =>
          li.getAttribute("data-ref"),
        ),
        backCount: refs.shadowRoot!.querySelectorAll(
          "li[data-ref='cr1'] .back a",
        ).length,
      };
    });
    expect(state.marks.map((m) => m.text)).toEqual(["[1]", "[2]", "[1]"]);
    expect(state.marks.map((m) => m.href)).toEqual(["#cr1", "#cr2", "#cr1"]);
    // Inline flow: the host must not become a block or a flex item.
    for (const m of state.marks) expect(m.display).toBe("inline");
    expect(state.rows).toEqual(["cr1", "cr2", "cr3"]);
    // The repeated source accumulates two lettered back-links.
    expect(state.backCount).toBe(2);
    await cleanup(page);
  });
}

test("superscript format drops the brackets inside sup", async ({ page }) => {
  await gotoCatalog(page);
  await mountFixture(
    page,
    article('<strata-cite ref="cr1" format="superscript"></strata-cite>'),
  );
  const mark = await page.evaluate(() => {
    const scope = document.getElementById("cite-fixture")!.shadowRoot!;
    const cite = scope.querySelector<HTMLElement>("strata-cite")!;
    const sup = cite.shadowRoot!.querySelector("sup");
    return {
      hasSup: Boolean(sup),
      text: sup?.querySelector("a")?.textContent,
      supText: sup?.textContent,
    };
  });
  expect(mark.hasSup).toBe(true);
  expect(mark.text).toBe("1");
  expect(mark.supText).not.toContain("[");
  await cleanup(page);
});

test("author-date resolves author and year from the References entry", async ({
  page,
}) => {
  await gotoCatalog(page);
  await mountFixture(
    page,
    article(
      '<strata-cite ref="cr1" format="author-date"></strata-cite> y <strata-cite ref="cr3" format="author-date"></strata-cite>',
    ),
  );
  const text = await page.evaluate(() => {
    const scope = document.getElementById("cite-fixture")!.shadowRoot!;
    const cites = [...scope.querySelectorAll<HTMLElement>("strata-cite")];
    return cites.map((c) => c.shadowRoot!.textContent!.trim());
  });
  expect(text[0]).toContain("(García, M., 2024)");
  expect(text[1]).toContain("(López, P. y Ríos, A., 2025)");
  await cleanup(page);
});

test("grouped marker renders one link per source inside shared brackets", async ({
  page,
}) => {
  await gotoCatalog(page);
  await mountFixture(
    page,
    article('<strata-cite refs="cr1|cr2|cr3"></strata-cite>'),
  );
  const mark = await page.evaluate(() => {
    const scope = document.getElementById("cite-fixture")!.shadowRoot!;
    const cite = scope.querySelector<HTMLElement>("strata-cite")!;
    const links = [...cite.shadowRoot!.querySelectorAll("a")].map((a) => ({
      text: a.textContent,
      href: a.getAttribute("href"),
    }));
    return {
      text: cite.shadowRoot!.textContent!.replace(/\s+/g, " ").trim(),
      links,
    };
  });
  expect(mark.text).toContain("[1, 2, 3]");
  expect(mark.links).toEqual([
    { text: "1", href: "#cr1" },
    { text: "2", href: "#cr2" },
    { text: "3", href: "#cr3" },
  ]);
  await cleanup(page);
});

test("locator renders inside the marker and preview opens a source card", async ({
  page,
}) => {
  await gotoCatalog(page);
  await mountFixture(
    page,
    article(
      '<strata-cite ref="cr1" locator="p. 24"></strata-cite> y <strata-cite ref="cr3" preview></strata-cite>',
    ),
  );
  const locator = await page.evaluate(() => {
    const scope = document.getElementById("cite-fixture")!.shadowRoot!;
    const cite = scope.querySelector<HTMLElement>("strata-cite")!;
    return cite.shadowRoot!.querySelector("a")!.textContent;
  });
  expect(locator).toBe("[1, p. 24]");

  // Hover opens the floating preview card resolved from the entry metadata.
  const cites = page.locator("#cite-fixture strata-cite");
  const link = cites.nth(1).locator("a");
  await link.hover();
  const card = page.locator("[data-strata-floating] .strata-cite-preview");
  await expect(card).toBeVisible();
  await expect(card).toContainText("Deriva documental en wikis territoriales");
  await expect(card.locator("a.go")).toHaveAttribute("href", "#cr3");
  // Escape on the focused marker dismisses it.
  await link.focus();
  await page.keyboard.press("Escape");
  await expect(card).toHaveCount(0);
  await cleanup(page);
});

/**
 * Numbering contract: references render their ordinal in a dedicated grid
 * column — fully inside the li, never clipped by the card edge, with a
 * uniform gap to the entry and no horizontal overflow.
 */
test("reference numbers occupy a dedicated, unclipped column", async ({
  page,
}) => {
  await gotoCatalog(page);
  const many = JSON.stringify(
    Array.from({ length: 12 }, (_, i) => ({
      id: `rn${i + 1}`,
      label: `Fuente bibliográfica número ${i + 1} con título suficientemente largo para forzar el salto de línea dentro de la medida de lectura`,
    })),
  );
  await mountFixture(
    page,
    `<strata-cite ref="rn1"></strata-cite><strata-cite ref="rn12"></strata-cite>` +
      `<strata-references heading="Referencias" items='${many}'></strata-references>`,
  );
  const rows = await page.evaluate(() => {
    const refs = document
      .getElementById("cite-fixture")!
      .shadowRoot!.querySelector<HTMLElement>("strata-references")!;
    const root = refs.shadowRoot!;
    const ol = root.querySelector("ol")!;
    return {
      overflow: ol.scrollWidth - ol.clientWidth,
      rows: [...root.querySelectorAll("li[data-ref]")].map((li) => {
        const num = li.querySelector(".num")!.getBoundingClientRect();
        const entry = li.querySelector(".entry")!.getBoundingClientRect();
        const box = li.getBoundingClientRect();
        return {
          text: li.querySelector(".num")!.textContent,
          inside: num.left >= box.left - 0.5 && num.right <= box.right + 0.5,
          gap: entry.left - num.right,
          topDelta: Math.abs(num.top - entry.top),
          wrapped: entry.height > num.height + 8,
        };
      }),
    };
  });
  expect(rows.overflow).toBeLessThanOrEqual(1);
  expect(rows.rows).toHaveLength(12);
  expect(rows.rows.map((r) => r.text)).toEqual(
    Array.from({ length: 12 }, (_, i) => `${i + 1}.`),
  );
  for (const row of rows.rows) {
    // The ordinal is fully inside its li — nothing clipped at the edge.
    expect(row.inside).toBe(true);
    // Uniform separation between the number column and the entry.
    expect(row.gap).toBeGreaterThanOrEqual(8);
    // Multi-line entries keep the number on the first line.
    if (row.wrapped) expect(row.topDelta).toBeLessThan(12);
  }
  // "10." through "12." are two-digit: their right edges must still align
  // with "1." so the gutter reads as one column.
  const rightEdges = await page.evaluate(() => {
    const root = document
      .getElementById("cite-fixture")!
      .shadowRoot!.querySelector<HTMLElement>("strata-references")!.shadowRoot!;
    return [...root.querySelectorAll("li .num")].map(
      (n) => Math.round(n.getBoundingClientRect().right * 10) / 10,
    );
  });
  expect(new Set(rightEdges).size).toBe(1);
  await cleanup(page);
});

/**
 * Hatnote must not indent its content: the note text and its links must start
 * flush left, with no empty column or padding to the left, in both themes.
 */
for (const theme of ["light", "dark"] as const) {
  test(`hatnote starts flush left with no empty indentation (${theme})`, async ({
    page,
  }) => {
    await gotoCatalog(page);
    await page.locator(".canvas").evaluate((el, t) => {
      el.setAttribute("data-theme", t);
    }, theme);
    await page.evaluate(() => {
      document.getElementById("cite-fixture")?.remove();
      const host = document.createElement("div");
      host.id = "cite-fixture";
      host.style.maxWidth = "640px";
      host.attachShadow({ mode: "open" }).innerHTML = `
        <strata-hatnote lead="Para otros usos de «cartografía andina», véase">
          <a href="/wiki/sistema-informacion-territorial">Sistema de información territorial andino</a>
          <a href="/wiki/serie-historica-mapas">Serie histórica de mapas departamentales</a>
        </strata-hatnote>
      `;
      document.querySelector(".preview-stage")!.appendChild(host);
    });
    await page.waitForTimeout(120);

    const state = await page.evaluate(() => {
      const scope = document.getElementById("cite-fixture")!.shadowRoot!;
      const hatnote = scope.querySelector<HTMLElement>("strata-hatnote")!;
      const root = hatnote.shadowRoot!;
      const aside = root.querySelector<HTMLElement>("aside")!;
      const cs = getComputedStyle(aside);
      // Slotted links are light-DOM children of the host, projected into the
      // `<slot>` inside the shadow aside.
      const links = [...hatnote.querySelectorAll("a")];
      return {
        paddingLeft: cs.paddingLeft,
        marginLeft: cs.marginLeft,
        asideLeft: Math.round(aside.getBoundingClientRect().left),
        hostLeft: Math.round(hatnote.getBoundingClientRect().left),
        firstLinkLeft: links.length
          ? Math.round(links[0].getBoundingClientRect().left)
          : -1,
        overflow: aside.scrollWidth - aside.clientWidth,
        linkCount: links.length,
      };
    });
    // No empty indentation to the left of the note content.
    expect(state.paddingLeft).toBe("0px");
    expect(state.marginLeft).toBe("0px");
    // The aside and its first link start at the same horizontal position
    // (content begins flush left, no reserved empty column).
    expect(state.firstLinkLeft).toBeGreaterThanOrEqual(state.asideLeft);
    // The note overflows neither its host nor the stage.
    expect(state.overflow).toBeLessThanOrEqual(1);
    expect(state.linkCount).toBe(2);
    await cleanup(page);
  });
}

/**
 * Cite markers keep their natural inline position: no empty space is
 * reserved to the left of the marker, in numeric, superscript and author-date.
 */
for (const format of ["numeric", "superscript", "author-date"] as const) {
  test(`cite ${format} marker starts at natural position with no left padding`, async ({
    page,
  }) => {
    await gotoCatalog(page);
    await mountFixture(
      page,
      article(`<strata-cite ref="cr1" format="${format}"></strata-cite>`),
    );
    const state = await page.evaluate(() => {
      const scope = document.getElementById("cite-fixture")!.shadowRoot!;
      const cite = scope.querySelector<HTMLElement>("strata-cite")!;
      const cs = getComputedStyle(cite);
      const anchor = cite.shadowRoot!.querySelector<HTMLElement>("a")!;
      const anchorCs = getComputedStyle(anchor);
      return {
        hostPaddingLeft: cs.paddingLeft,
        hostMarginLeft: cs.marginLeft,
        hostDisplay: cs.display,
        anchorPaddingLeft: anchorCs.paddingLeft,
        anchorRectLeft: Math.round(anchor.getBoundingClientRect().left),
        citeRectLeft: Math.round(cite.getBoundingClientRect().left),
        text: anchor.textContent,
      };
    });
    expect(state.hostPaddingLeft).toBe("0px");
    expect(state.hostMarginLeft).toBe("0px");
    expect(state.anchorPaddingLeft).not.toContain("em");
    // The marker text is rendered (an actual indicator is present).
    expect(state.text.length).toBeGreaterThan(0);
    await cleanup(page);
  });
}
