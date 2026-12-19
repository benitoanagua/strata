import { describe, expect, it } from "vitest";
import { STRATA_COMPONENT_CATALOG } from "@strata-design-system/components";

describe("STRATA component catalog", () => {
  it("contains the canonical 104 components (including close-button)", () => {
    expect(STRATA_COMPONENT_CATALOG).toHaveLength(104);
    expect(new Set(STRATA_COMPONENT_CATALOG).size).toBe(104);
    expect(STRATA_COMPONENT_CATALOG).toContain("close-button");
  });
});
