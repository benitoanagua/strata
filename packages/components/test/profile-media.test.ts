import { describe, expect, it } from "vitest";
import "../src/media.js";
import { STRATA_MEDIA_TAGS } from "../src/media.js";
import { strataComponentsForProfile } from "../src/elements/ComponentCatalog.js";

describe("strata media profile entry point", () => {
  it("registers every media-profile element", () => {
    for (const tag of STRATA_MEDIA_TAGS) {
      expect(customElements.get(tag), tag).toBeTruthy();
    }
  });

  it("exports exactly the media-profile catalog tags", () => {
    expect([...STRATA_MEDIA_TAGS].sort()).toEqual(
      strataComponentsForProfile("media")
        .map((name) => `strata-${name}`)
        .sort(),
    );
  });

  it("does not register wiki or extra-profile elements", () => {
    for (const tag of [
      "strata-button",
      "strata-text-field",
      "strata-diff",
      "strata-card",
      "strata-carousel",
      "strata-grille",
      "strata-logo",
      "strata-slideshow",
      "strata-theme-toggle",
      "strata-tile",
      "strata-viewer-settings",
      "strata-sticky",
      "strata-ticker",
      "strata-ranked-list",
      "strata-gallery",
    ]) {
      expect(customElements.get(tag), tag).toBeUndefined();
    }
  });
});
