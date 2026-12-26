import { describe, expect, it } from "vitest";
import "../src/wiki.js";
import { STRATA_WIKI_TAGS } from "../src/wiki.js";
import { strataComponentsForProfile } from "../src/elements/ComponentCatalog.js";

describe("strata wiki profile entry point", () => {
  it("registers every wiki-profile element", () => {
    for (const tag of STRATA_WIKI_TAGS) {
      expect(customElements.get(tag), tag).toBeTruthy();
    }
  });

  it("exports exactly the wiki-profile catalog tags", () => {
    expect([...STRATA_WIKI_TAGS].sort()).toEqual(
      strataComponentsForProfile("wiki").map((name) => `strata-${name}`).sort(),
    );
  });

  it("does not register media or extra-profile elements", () => {
    for (const tag of [
      "strata-carousel",
      "strata-slideshow",
      "strata-gallery",
      "strata-grille",
      "strata-ticker",
      "strata-quote",
      "strata-ranked-list",
      "strata-sticky",
    ]) {
      expect(customElements.get(tag), tag).toBeUndefined();
    }
  });
});
