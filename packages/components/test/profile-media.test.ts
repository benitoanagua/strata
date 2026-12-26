import { describe, expect, it } from "vitest";
import "../src/media.js";
import { STRATA_MEDIA_TAGS } from "../src/media.js";

describe("strata media profile entry point", () => {
  it("registers every media-profile element", () => {
    for (const tag of STRATA_MEDIA_TAGS) {
      expect(customElements.get(tag), tag).toBeTruthy();
    }
  });

  it("does not register wiki-profile elements", () => {
    for (const tag of [
      "strata-button",
      "strata-text-field",
      "strata-diff",
      "strata-sticky",
      "strata-ticker",
      "strata-ranked-list",
      "strata-gallery",
    ]) {
      expect(customElements.get(tag), tag).toBeUndefined();
    }
  });
});
