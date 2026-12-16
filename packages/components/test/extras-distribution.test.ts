import { describe, it, expect } from "vitest";
import "../src/elements/index.js";

const CORE_ONLY_TAGS = [
  "strata-button",
  "strata-card",
  "strata-modal",
  "strata-popover",
] as const;

const EXTRA_TAGS = [
  "strata-tile",
  "strata-auth-card",
  "strata-theme-toggle",
  "strata-viewer-settings",
] as const;

describe("extras distribution", () => {
  it("the core entrypoint does not register extras or the removed overlay", () => {
    for (const tag of CORE_ONLY_TAGS) {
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
    expect(customElements.get("strata-auth-card")).toBeUndefined();
    expect(customElements.get("strata-theme-toggle")).toBeUndefined();
    expect(customElements.get("strata-viewer-settings")).toBeUndefined();
  });

  it("the auth-card entrypoint registers only strata-auth-card", async () => {
    await import("../src/extras/auth-card.js");
    expect(customElements.get("strata-auth-card")).toBeDefined();
    expect(customElements.get("strata-theme-toggle")).toBeUndefined();
    expect(customElements.get("strata-viewer-settings")).toBeUndefined();
  });

  it("the theme-toggle entrypoint registers only strata-theme-toggle", async () => {
    await import("../src/extras/theme-toggle.js");
    expect(customElements.get("strata-theme-toggle")).toBeDefined();
    expect(customElements.get("strata-viewer-settings")).toBeUndefined();
  });

  it("the viewer-settings entrypoint registers only strata-viewer-settings", async () => {
    await import("../src/extras/viewer-settings.js");
    expect(customElements.get("strata-viewer-settings")).toBeDefined();
  });
});
