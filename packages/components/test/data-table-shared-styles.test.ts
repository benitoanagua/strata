import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { StrataDataTable } from "../src/elements/DataTable/DataTable.js";

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../src/elements/DataTable",
);

describe("DataTable shared shadow and SSR styles", () => {
  it("uses one stylesheet for prop-rendered and server-rendered tables", () => {
    const source = fs.readFileSync(path.join(root, "DataTable.ts"), "utf8");
    const stylesheet = fs.readFileSync(
      path.join(root, "DataTable.css"),
      "utf8",
    );
    expect(source).toContain('import tableCSS from "./DataTable.css?inline"');
    expect(source).toContain("unsafeCSS(tableCSS)");
    expect(stylesheet).toContain(":host table");
    expect(stylesheet).toContain("strata-data-table table");
    expect(stylesheet).toContain(":host td.numeric");
    expect(stylesheet).toContain("strata-data-table td.numeric");
    // Variant selectors must cover both the shadow host and slotted tables.
    for (const selector of [
      ":host([striped]) tbody tr:nth-child(even)",
      "strata-data-table[striped] tbody tr:nth-child(even)",
      ':host([size="small"])',
      'strata-data-table[size="small"]',
      ':host([vertical-align="top"])',
      'strata-data-table[vertical-align="top"]',
      ':host([responsive="stack"]) td',
      'strata-data-table[responsive="stack"] td',
      ':host([responsive="auto"]) td',
      'strata-data-table[responsive="auto"] td',
      'td[data-label]:not([data-label=""])::before',
      'strata-data-table[responsive="auto"]\n    td[data-label]:not([data-label=""])::before',
    ]) {
      expect(stylesheet).toContain(selector);
    }
    // `?inline` CSS resolves to an empty string under vitest, so the shared
    // stylesheet content is asserted from disk above; here we verify the
    // component still composes exactly host-scroll + shared-table styles.
    expect(StrataDataTable.styles).toHaveLength(2);
  });

  it("keeps host scrolling separate from table presentation", () => {
    expect(StrataDataTable.styles[0].cssText).toContain("overflow: auto");
    expect(StrataDataTable.styles[1].cssText).not.toContain("overflow: auto");
  });
});
