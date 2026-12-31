import { describe, expect, it } from "vitest";
import { STRATA_COMPONENT_CATALOG } from "@strata-design-system/components";

describe("STRATA component catalog", () => {
  it("contains the canonical 103 components (including accordion-item and close-button)", () => {
    expect(STRATA_COMPONENT_CATALOG).toHaveLength(103);
    expect(new Set(STRATA_COMPONENT_CATALOG).size).toBe(103);
    expect(STRATA_COMPONENT_CATALOG).toContain("close-button");
    expect(STRATA_COMPONENT_CATALOG).toContain("accordion-item");
  });
});
