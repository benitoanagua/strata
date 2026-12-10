import { describe, it, expect } from "vitest";
import "../src/elements/index.ts";

async function mount<T extends HTMLElement>(tag: string): Promise<T> {
  const el = document.createElement(tag) as T;
  document.body.appendChild(el);
  await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  return el;
}

function flush() {
  return new Promise((r) => setTimeout(r, 0));
}

describe("DataTable prop-driven API", () => {
  it("renders columns and rows from pipe-delimited strings", async () => {
    const el = await mount<HTMLElement>("strata-data-table");
    el.setAttribute("columns", "Name|Score");
    el.setAttribute("rows", "Alpha|9.1\nBeta|8.4");
    await flush();
    const table = el.shadowRoot?.querySelector("table");
    expect(table).toBeTruthy();
    expect(table?.querySelectorAll("th")).toHaveLength(2);
    expect(table?.querySelectorAll("tbody tr")).toHaveLength(2);
    expect(table?.textContent).toContain("Alpha");
    el.remove();
  });

  it("renders JSON columns with numeric alignment", async () => {
    const el = await mount<HTMLElement>("strata-data-table");
    el.setAttribute(
      "columns",
      '[{"label":"Name"},{"label":"Score","numeric":true}]',
    );
    el.setAttribute("rows", '[["Alpha",9.1],["Beta",8.4]]');
    await flush();
    const numericTh = el.shadowRoot?.querySelector("th.numeric");
    expect(numericTh?.textContent?.trim()).toBe("Score");
    const numericTd = el.shadowRoot?.querySelector("td.numeric");
    expect(numericTd?.textContent?.trim()).toBe("9.1");
    el.remove();
  });

  it("accepts JS arrays directly", async () => {
    const el = (await mount<HTMLElement>(
      "strata-data-table",
    )) as HTMLElement & {
      columns: unknown;
      rows: unknown;
      updateComplete: Promise<unknown>;
    };
    el.columns = ["A", "B"];
    el.rows = [["1", "2"]];
    await el.updateComplete;
    await flush();
    expect(el.shadowRoot?.querySelectorAll("td")).toHaveLength(2);
    el.remove();
  });
});
