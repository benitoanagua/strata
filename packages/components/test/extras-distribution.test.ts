import { describe, it, expect } from "vitest";
import "../src/elements/index.js";

const CORE_TAGS = [
  "strata-button",
  "strata-auth-card",
  "strata-modal",
  "strata-popover",
] as const;

const EXTRA_TAGS = [
  "strata-tile",
  "strata-theme-toggle",
  "strata-viewer-settings",
  "strata-logo",
  "strata-grille",
  "strata-grille-item",
  "strata-carousel",
  "strata-slideshow",
  "strata-sticky",
  "strata-ticker",
  "strata-ranked-list",
  "strata-gallery",
] as const;

describe("extras distribution", () => {
  it("the core entrypoint registers core components and auth-card, but no extras", () => {
    for (const tag of CORE_TAGS) {
      expect(customElements.get(tag), tag).toBeDefined();
    }
    for (const tag of EXTRA_TAGS) {
      expect(customElements.get(tag), tag).toBeUndefined();
    }
    expect(customElements.get("strata-overlay")).toBeUndefined();
  });

  it("the tile entrypoint registers only strata-tile", async () => {
    await import("../src/extras/tile.js");
    expect(customElements.get("strata-tile")).toBeDefined();
    expect(customElements.get("strata-theme-toggle")).toBeUndefined();
    expect(customElements.get("strata-viewer-settings")).toBeUndefined();
    expect(customElements.get("strata-logo")).toBeUndefined();
    expect(customElements.get("strata-grille")).toBeUndefined();
    expect(customElements.get("strata-carousel")).toBeUndefined();
    expect(customElements.get("strata-slideshow")).toBeUndefined();
  });

  it("the theme-toggle entrypoint registers only strata-theme-toggle", async () => {
    await import("../src/extras/theme-toggle.js");
    expect(customElements.get("strata-theme-toggle")).toBeDefined();
    expect(customElements.get("strata-viewer-settings")).toBeUndefined();
    expect(customElements.get("strata-logo")).toBeUndefined();
    expect(customElements.get("strata-grille")).toBeUndefined();
    expect(customElements.get("strata-carousel")).toBeUndefined();
    expect(customElements.get("strata-slideshow")).toBeUndefined();
  });

  it("the viewer-settings entrypoint registers only strata-viewer-settings", async () => {
    await import("../src/extras/viewer-settings.js");
    expect(customElements.get("strata-viewer-settings")).toBeDefined();
    expect(customElements.get("strata-logo")).toBeUndefined();
    expect(customElements.get("strata-grille")).toBeUndefined();
    expect(customElements.get("strata-carousel")).toBeUndefined();
    expect(customElements.get("strata-slideshow")).toBeUndefined();
  });

  it("the logo entrypoint registers only strata-logo", async () => {
    await import("../src/extras/logo.js");
    expect(customElements.get("strata-logo")).toBeDefined();
    expect(customElements.get("strata-grille")).toBeUndefined();
    expect(customElements.get("strata-carousel")).toBeUndefined();
    expect(customElements.get("strata-slideshow")).toBeUndefined();
  });

  it("the grille entrypoint registers only grille elements", async () => {
    await import("../src/extras/grille.js");
    expect(customElements.get("strata-grille")).toBeDefined();
    expect(customElements.get("strata-grille-item")).toBeDefined();
    expect(customElements.get("strata-carousel")).toBeUndefined();
    expect(customElements.get("strata-slideshow")).toBeUndefined();
  });

  it("the carousel entrypoint registers only strata-carousel", async () => {
    await import("../src/extras/carousel.js");
    expect(customElements.get("strata-carousel")).toBeDefined();
    expect(customElements.get("strata-slideshow")).toBeUndefined();
  });

  it("the slideshow entrypoint registers only strata-slideshow", async () => {
    await import("../src/extras/slideshow.js");
    expect(customElements.get("strata-slideshow")).toBeDefined();
    expect(customElements.get("strata-carousel")).toBeDefined();
  });

  it("the card entrypoint registers only strata-card", async () => {
    await import("../src/extras/card.js");
    expect(customElements.get("strata-card")).toBeDefined();
    expect(customElements.get("strata-auth-card")).toBeDefined();
  });

  it("the sticky entrypoint registers only strata-sticky", async () => {
    await import("../src/extras/sticky.js");
    expect(customElements.get("strata-sticky")).toBeDefined();
    expect(customElements.get("strata-ticker")).toBeUndefined();
    expect(customElements.get("strata-ranked-list")).toBeUndefined();
    expect(customElements.get("strata-gallery")).toBeUndefined();
  });

  it("the ticker entrypoint registers only strata-ticker", async () => {
    await import("../src/extras/ticker.js");
    expect(customElements.get("strata-ticker")).toBeDefined();
    expect(customElements.get("strata-ranked-list")).toBeUndefined();
    expect(customElements.get("strata-gallery")).toBeUndefined();
  });

  it("the ranked-list entrypoint registers only strata-ranked-list", async () => {
    await import("../src/extras/ranked-list.js");
    expect(customElements.get("strata-ranked-list")).toBeDefined();
    expect(customElements.get("strata-gallery")).toBeUndefined();
  });

  it("the gallery entrypoint registers only strata-gallery", async () => {
    await import("../src/extras/gallery.js");
    expect(customElements.get("strata-gallery")).toBeDefined();
  });
});
