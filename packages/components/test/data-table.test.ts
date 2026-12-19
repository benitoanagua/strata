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

describe("DataTable variants and semantics", () => {
  it("reflects variant attributes on the host", async () => {
    const el = (await mount<HTMLElement>(
      "strata-data-table",
    )) as HTMLElement & {
      striped: boolean;
      divider: boolean;
      hover: boolean;
      size: string;
      vertical_align: string;
      responsive: string;
      updateComplete: Promise<unknown>;
    };
    el.striped = true;
    el.divider = false;
    el.hover = false;
    el.size = "small";
    el.vertical_align = "top";
    el.responsive = "stack";
    await el.updateComplete;
    expect(el.hasAttribute("striped")).toBe(true);
    expect(el.hasAttribute("divider")).toBe(false);
    expect(el.hasAttribute("hover")).toBe(false);
    expect(el.getAttribute("size")).toBe("small");
    expect(el.getAttribute("vertical-align")).toBe("top");
    expect(el.getAttribute("responsive")).toBe("stack");
    el.remove();
  });

  it("renders caption, scope=col headers and a tfoot", async () => {
    const el = (await mount<HTMLElement>(
      "strata-data-table",
    )) as HTMLElement & {
      columns: unknown;
      rows: unknown;
      footer: unknown;
      caption: string;
      updateComplete: Promise<unknown>;
    };
    el.caption = "Monthly report";
    el.columns = ["Name", "Score"];
    el.rows = [["Alpha", "9.1"]];
    el.footer = [["Total", "9.1"]];
    await el.updateComplete;
    const root = el.shadowRoot!;
    expect(root.querySelector("caption")?.textContent?.trim()).toBe(
      "Monthly report",
    );
    expect(root.querySelectorAll("th[scope='col']")).toHaveLength(2);
    const tfoot = root.querySelector("tfoot");
    expect(tfoot?.textContent).toContain("Total");
    expect(tfoot?.querySelectorAll("td")).toHaveLength(2);
    el.remove();
  });

  it("emits data-label on cells for the stacked layout", async () => {
    const el = (await mount<HTMLElement>(
      "strata-data-table",
    )) as HTMLElement & {
      columns: unknown;
      rows: unknown;
      updateComplete: Promise<unknown>;
    };
    el.columns = [{ label: "Name" }, { label: "Score", numeric: true }];
    el.rows = [["Alpha", "9.1"]];
    await el.updateComplete;
    const cells = el.shadowRoot!.querySelectorAll("tbody td");
    expect(cells[0].getAttribute("data-label")).toBe("Name");
    expect(cells[1].getAttribute("data-label")).toBe("Score");
    el.remove();
  });

  it("applies column width via colgroup and rejects unsafe values", async () => {
    const el = (await mount<HTMLElement>(
      "strata-data-table",
    )) as HTMLElement & {
      columns: unknown;
      rows: unknown;
      updateComplete: Promise<unknown>;
    };
    el.columns = [
      { label: "Name", width: "40%" },
      { label: "Bad", width: '10px" onload="alert(1)' },
      { label: "Score", width: "8rem" },
    ];
    el.rows = [["a", "b", "c"]];
    await el.updateComplete;
    const cols = el.shadowRoot!.querySelectorAll("colgroup col");
    expect(cols).toHaveLength(3);
    expect(cols[0].getAttribute("style")).toContain("40%");
    expect(cols[1].getAttribute("style") ?? "").not.toContain("onload");
    expect(cols[2].getAttribute("style")).toContain("8rem");
    el.remove();
  });

  it("marks truncated cells and exposes the full value via title", async () => {
    const el = (await mount<HTMLElement>(
      "strata-data-table",
    )) as HTMLElement & {
      columns: unknown;
      rows: unknown;
      updateComplete: Promise<unknown>;
    };
    el.columns = [{ label: "Name" }, { label: "Notes", truncate: true }];
    el.rows = [["Alpha", "A very long note that will be ellipsized"]];
    await el.updateComplete;
    const td = el.shadowRoot!.querySelectorAll("tbody td")[1];
    expect(td.classList.contains("truncate")).toBe(true);
    expect(td.getAttribute("title")).toBe(
      "A very long note that will be ellipsized",
    );
    el.remove();
  });

  it("applies align and nowrap column options", async () => {
    const el = (await mount<HTMLElement>(
      "strata-data-table",
    )) as HTMLElement & {
      columns: unknown;
      rows: unknown;
      updateComplete: Promise<unknown>;
    };
    el.columns = [
      { label: "Name", align: "center" },
      { label: "Code", nowrap: true },
    ];
    el.rows = [["Alpha", "X-123"]];
    await el.updateComplete;
    const cells = el.shadowRoot!.querySelectorAll("tbody td");
    expect(cells[0].classList.contains("align-center")).toBe(true);
    expect(cells[1].classList.contains("nowrap")).toBe(true);
    el.remove();
  });

  it("combines striped, hover and divider attributes without conflict", async () => {
    const el = (await mount<HTMLElement>(
      "strata-data-table",
    )) as HTMLElement & {
      columns: unknown;
      rows: unknown;
      striped: boolean;
      hover: boolean;
      divider: boolean;
      updateComplete: Promise<unknown>;
    };
    el.columns = ["A", "B"];
    el.rows = [
      ["1", "2"],
      ["3", "4"],
    ];
    el.striped = true;
    el.hover = true;
    el.divider = true;
    await el.updateComplete;
    expect(el.hasAttribute("striped")).toBe(true);
    expect(el.hasAttribute("hover")).toBe(true);
    expect(el.hasAttribute("divider")).toBe(true);
    expect(el.shadowRoot!.querySelectorAll("tbody tr")).toHaveLength(2);
    el.remove();
  });
});
