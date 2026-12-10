import { describe, expect, it } from "vitest";
import {
  STRATA_COMPONENT_CATALOG,
  STRATA_COMPONENT_PROFILES,
  strataComponentsForProfile,
} from "../src/elements/index.js";

describe("STRATA component profiles (ADR-0002)", () => {
  it("assigns every canonical catalog component to exactly one profile", () => {
    for (const name of STRATA_COMPONENT_CATALOG) {
      expect(["wiki", "media"]).toContain(STRATA_COMPONENT_PROFILES[name]);
    }
    expect(Object.keys(STRATA_COMPONENT_PROFILES)).toHaveLength(
      STRATA_COMPONENT_CATALOG.length,
    );
  });

  it("splits the catalog into disjoint wiki and media sets", () => {
    const wiki = strataComponentsForProfile("wiki");
    const media = strataComponentsForProfile("media");
    expect(wiki.length + media.length).toBe(STRATA_COMPONENT_CATALOG.length);
    expect(wiki.filter((n) => media.includes(n))).toHaveLength(0);
    // Media profile is the focused collection: galleries, carousels,
    // slideshows, grids and editorial promotion — nothing else.
    expect(media.sort()).toEqual([
      "carousel",
      "gallery",
      "grille",
      "quote",
      "ranked-list",
      "slideshow",
      "ticker",
    ]);
  });
});
