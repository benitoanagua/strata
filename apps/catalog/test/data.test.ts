import { mount, unmount } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import "@strata-design-system/components";
import "@strata-design-system/components/extras/card";
import "@strata-design-system/components/extras/ranked-list";
import Data from "../src/lib/scenarios/Data.svelte";
import { knowledgeBase } from "../src/lib/demo-data";

let host: HTMLDivElement | undefined;
let app: ReturnType<typeof mount> | undefined;

const tick = () => new Promise((r) => setTimeout(r, 0));

async function render() {
  host = document.createElement("div");
  document.body.appendChild(host);
  app = mount(Data, { target: host });
  await tick();
  await tick();
  return host;
}

const q = <T extends Element = HTMLElement>(
  sel: string,
  root: ParentNode = document,
) => root.querySelector(sel) as T | null;
const qa = (sel: string, root: ParentNode = document) =>
  [...root.querySelectorAll(sel)] as HTMLElement[];

const TOTAL_ARTICLES = knowledgeBase.articles.length;

afterEach(async () => {
  if (app) await unmount(app);
  host?.remove();
  app = undefined;
  host = undefined;
});

describe("Data scenario (shared dataset showcase)", () => {
  it("renders every demonstration section simultaneously", async () => {
    const el = await render();
    expect(q("strata-page-header", el)).not.toBeNull();
    expect(q("strata-filter-bar", el)).not.toBeNull();
    expect(q("strata-select", el)).not.toBeNull();
    expect(q("strata-data-table", el)).not.toBeNull();
    expect(q("strata-pagination", el)).not.toBeNull();
    expect(q("strata-index-list", el)).not.toBeNull();
    expect(q("strata-ranked-list", el)).not.toBeNull();
    expect(qa("strata-card", el)).toHaveLength(TOTAL_ARTICLES);
    // Category chips use compact labels; full titles stay as criteria.
    const filterBar = q<any>("strata-filter-bar", el);
    expect(filterBar.items).toContain("Interfaces OM / INV");
    expect(filterBar.items).toContain("Oracle EBS");
    expect(filterBar.items).not.toContain("Order Management");
  });

  it("paginates the table for real: 4 rows per page, 2 pages total", async () => {
    const el = await render();
    const table = q<any>("strata-data-table", el);
    expect(table).not.toBeNull();
    expect(table.querySelectorAll("tbody tr")).toHaveLength(4);
    const pagination = q<any>("strata-pagination", el);
    expect(pagination.pages).toBe(2);
    // tfoot totals cover the whole filtered set, not just the page.
    const footCells = table.querySelectorAll("tfoot td");
    expect(footCells[0]?.textContent).toContain(`${TOTAL_ARTICLES} artículos`);
    const totalWords = knowledgeBase.articles.reduce(
      (n, a) => n + a.wordCount,
      0,
    );
    expect(footCells[2]?.textContent).toContain(
      totalWords.toLocaleString("es-ES"),
    );
  });

  it("keeps table, cards and ranking derived from the same set", async () => {
    const el = await render();
    const tableTitles = qa("tbody tr td:first-child", el).map((td) =>
      td.textContent?.trim(),
    );
    const cardTitles = qa(".data-card__title", el).map((n) =>
      n.textContent?.trim(),
    );
    expect(cardTitles.slice(0, 4)).toEqual(tableTitles);
    // Ranking is ordered by word count, descending.
    const rankedList = q<any>("strata-ranked-list", el);
    expect(rankedList).not.toBeNull();
    const ranked = [
      ...(rankedList.shadowRoot?.querySelectorAll("li") ?? []),
    ].map((li) => li.querySelector("span:last-child")?.textContent?.trim());
    const expected = [...knowledgeBase.articles]
      .sort((a, b) => b.wordCount - a.wordCount)
      .map((a) => a.title);
    expect(ranked).toEqual(expected);
  });

  it("filters every view through the shared category chips", async () => {
    const el = await render();
    const filterBar = q<any>("strata-filter-bar", el);
    const target = knowledgeBase.articles[0];
    filterBar.dispatchEvent(
      new CustomEvent("strata-change", {
        bubbles: true,
        composed: true,
        detail: {
          value: {
            category: "Conciliación",
            view: "list",
            sort: "asc",
            search: "",
          },
        },
      }),
    );
    await tick();
    await tick();
    const rows = qa("tbody tr", el);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.textContent).toContain(target.title);
    expect(qa("strata-card", el)).toHaveLength(1);
    expect(q<any>("strata-pagination", el)?.pages).toBe(1);
    // The alphabetical index always covers the complete dataset.
    const indexList = q<any>("strata-index-list", el);
    const groups = JSON.parse(indexList.groups) as {
      heading: string;
      items: { label: string }[];
    }[];
    expect(groups.flatMap((g) => g.items)).toHaveLength(TOTAL_ARTICLES);
  });

  it("sorts the shared listing via the order select", async () => {
    const el = await render();
    const select = q<any>("strata-select", el);
    select.dispatchEvent(
      new CustomEvent("strata-change", {
        bubbles: true,
        composed: true,
        detail: { value: "words" },
      }),
    );
    await tick();
    await tick();
    const firstCard = q(".data-card__title", el)?.textContent?.trim();
    const mostWords = [...knowledgeBase.articles].sort(
      (a, b) => b.wordCount - a.wordCount,
    )[0];
    expect(firstCard).toBe(mostWords.title);
  });

  it("shows an empty state with a working clear action", async () => {
    const el = await render();
    const searchField = q<any>("strata-search-field", el);
    searchField.dispatchEvent(
      new CustomEvent("strata-input", {
        bubbles: true,
        composed: true,
        detail: { value: "zzz-no-match" },
      }),
    );
    await tick();
    await tick();
    expect(q("strata-empty-state", el)).not.toBeNull();
    expect(q("strata-data-table", el)).toBeNull();
    const clear = q<any>("strata-empty-state strata-button", el);
    expect(clear).not.toBeNull();
    clear.click();
    await tick();
    await tick();
    expect(q("strata-data-table", el)).not.toBeNull();
    expect(qa("tbody tr", el)).toHaveLength(4);
  });
});
