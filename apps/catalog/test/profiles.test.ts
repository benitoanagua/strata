import { describe, expect, it } from "vitest";
import "@strata-design-system/components";
import {
  STRATA_COMPONENT_CATALOG,
  STRATA_COMPONENT_PROFILES,
} from "@strata-design-system/components";
import { catalog, strataProfileForTag } from "../src/lib/componentRegistry";

describe("catalog ↔ canonical profile sync (ADR-0002)", () => {
  it("every registry entry exposes the canonical profile for its tag", () => {
    for (const entry of catalog) {
      const name = entry.tagName.replace(/^strata-/, "");
      const canonical = STRATA_COMPONENT_PROFILES[name as never];
      if (canonical) {
        expect(entry.profile, entry.tagName).toBe(canonical);
      } else {
        // Tags outside the canonical 104 default to the wiki profile.
        expect(entry.profile).toBe("wiki");
      }
    }
  });

  it("covers all canonical catalog components through registry tags", () => {
    const tags = new Set(catalog.map((e) => e.tagName));
    const missing = STRATA_COMPONENT_CATALOG.filter(
      (name) => !tags.has(`strata-${name}`),
    );
    expect(missing).toEqual([]);
  });
});
