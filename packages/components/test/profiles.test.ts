import { describe, expect, it } from "vitest";
import {
  STRATA_COMPONENT_CATALOG,
  STRATA_COMPONENT_PROFILES,
  strataComponentsForProfile,
} from "../src/elements/index.js";

describe("STRATA component profiles (ADR-0002)", () => {
  it("assigns every canonical catalog component to exactly one profile", () => {
    for (const name of STRATA_COMPONENT_CATALOG) {
      expect(["wiki", "media", "extra"]).toContain(
        STRATA_COMPONENT_PROFILES[name],
      );
    }
    expect(Object.keys(STRATA_COMPONENT_PROFILES)).toHaveLength(
      STRATA_COMPONENT_CATALOG.length,
    );
  });

  it("splits the catalog into disjoint wiki, media and extra sets", () => {
    const wiki = strataComponentsForProfile("wiki");
    const media = strataComponentsForProfile("media");
    const extra = strataComponentsForProfile("extra");
    expect(wiki.length + media.length + extra.length).toBe(
      STRATA_COMPONENT_CATALOG.length,
    );
    expect(
      wiki.filter((name) => media.includes(name) || extra.includes(name)),
    ).toHaveLength(0);
    expect(media.filter((n) => extra.includes(n))).toHaveLength(0);
    // ContextSwitcher remains available from the full legacy bundle, but is
    // not a canonical profile component.
    expect(STRATA_COMPONENT_CATALOG).not.toContain("context-switcher");
    // Quote remains in Media; the 12 optional catalog components are Extras.
    expect(media.sort()).toEqual(["quote"]);
    expect(extra.sort()).toEqual([
      "card",
      "carousel",
      "gallery",
      "grille",
      "logo",
      "ranked-list",
      "slideshow",
      "sticky",
      "theme-toggle",
      "ticker",
      "tile",
      "viewer-settings",
    ]);
  });
});
