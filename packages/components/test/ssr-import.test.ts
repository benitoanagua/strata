// @vitest-environment node
import { describe, expect, it } from "vitest";

/**
 * The package entrypoints must be importable in plain Node (SSR, tooling,
 * type-level consumers). Element classes still evaluate — Lit's
 * ReactiveElement extends HTMLElement at definition time — but nothing is
 * registered or rendered on the server: src/ssr-dom.ts installs inert DOM
 * globals only when they are absent.
 */
describe("SSR-safe root import", () => {
  // The root entrypoint pulls in every element; allow well beyond the 5s
  // default for cold transforms under parallel turbo runs.
  it(
    "imports the root entrypoint without a DOM and registers nothing",
    { timeout: 30_000 },
    async () => {
      const mod = await import("../src/main.js");
      expect(mod.StrataButton).toBeDefined();
      expect(mod.installStrataDirtyGuard).toBeTypeOf("function");
      // No real custom-element registry exists in Node: nothing was defined.
      expect(customElements.get("strata-button")).toBeUndefined();
    },
  );

  it("imports the wiki and media profile entrypoints", async () => {
    const wiki = await import("../src/wiki.js");
    expect(wiki.StrataButton).toBeDefined();
    const media = await import("../src/media.js");
    expect(media.StrataQuote).toBeDefined();
    expect(customElements.get("strata-quote")).toBeUndefined();
  });

  it("imports an extras entrypoint", async () => {
    const tile = await import("../src/extras/tile.js");
    expect(tile.StrataTile).toBeDefined();
    expect(customElements.get("strata-tile")).toBeUndefined();
  });
});
