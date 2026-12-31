import { describe, expect, it } from "vitest";
import { catalog } from "../src/lib/componentRegistry";
import { allowsCatalogControl } from "../src/lib/props";
import {
  initialPlaygroundValues,
  normalizePlaygroundValue,
  usesRichPreviewFixture,
} from "../src/lib/playgroundPolicy";

function entry(id: string) {
  const found = catalog.find((item) => item.id === id);
  if (!found) throw new Error(`Missing catalog entry: ${id}`);
  return found;
}

function control(id: string, name: string) {
  const found = entry(id).controls.find((item) => item.name === name);
  if (!found) throw new Error(`Missing ${id} control: ${name}`);
  return found;
}

describe("rich preview fixture policy", () => {
  it.each(["tile", "grille"])("%s receives a rich preview fixture", (id) => {
    expect(usesRichPreviewFixture(id)).toBe(true);
  });

  it.each(["card", "button", "dialog", "accordion"])(
    "%s uses standard source defaults",
    (id) => {
      expect(usesRichPreviewFixture(id)).toBe(false);
    },
  );

  it("seeds Tile metadata and category in its rich preview", () => {
    const defaults = { show_meta: false, show_category: false };
    expect(initialPlaygroundValues("tile", defaults)).toEqual({
      show_meta: true,
      show_category: true,
    });
    expect(defaults).toEqual({ show_meta: false, show_category: false });
  });

  it("leaves Card to standard source defaults (slotted regions)", () => {
    const defaults = {
      variant: "outlined",
      size: "regular",
      orientation: "vertical",
      url: "",
    };
    expect(initialPlaygroundValues("card", defaults)).toEqual(defaults);
    expect(defaults).toEqual({
      variant: "outlined",
      size: "regular",
      orientation: "vertical",
      url: "",
    });
  });

  it("seeds Tile metadata and category in its rich preview", () => {
    const defaults = { show_meta: false, show_category: false };
    expect(initialPlaygroundValues("tile", defaults)).toEqual({
      show_meta: true,
      show_category: true,
    });
    expect(defaults).toEqual({ show_meta: false, show_category: false });
  });

  it("keeps Grille column counts integral and within the 1–6 contract", () => {
    expect(normalizePlaygroundValue("grille", "desktop", 0)).toBe(1);
    expect(normalizePlaygroundValue("grille", "mobile", 7)).toBe(6);
    expect(normalizePlaygroundValue("grille", "desktop", 2.6)).toBe(3);
    expect(normalizePlaygroundValue("grille", "desktop", "invalid")).toBe(1);
  });

  it("does not add demo-only values to Grille source defaults", () => {
    const defaults = {
      desktop: 3,
      mobile: 3,
      gap: "large",
      color: "soft",
    };
    expect(initialPlaygroundValues("grille", defaults)).toEqual(defaults);
  });
});

describe("catalog control filtering", () => {
  it("filters properties outside the curated allowlist", () => {
    expect(allowsCatalogControl(entry("card"), "variant")).toBe(true);
    expect(allowsCatalogControl(entry("card"), "size")).toBe(true);
    expect(allowsCatalogControl(entry("card"), "orientation")).toBe(true);
    expect(allowsCatalogControl(entry("card"), "url")).toBe(true);
    expect(allowsCatalogControl(entry("card"), "media_align")).toBe(false);
    expect(allowsCatalogControl(entry("grille"), "gap")).toBe(true);
    expect(allowsCatalogControl(entry("grille"), "debug")).toBe(false);
  });
});

describe("catalog registry: Card", () => {
  it("restricts controls to the mirrored card props", () => {
    expect(entry("card").controlAllowlist).toEqual(
      expect.arrayContaining(["variant", "size", "orientation", "url"]),
    );
    expect(entry("card").controlAllowlist).not.toEqual(
      expect.arrayContaining([
        "title",
        "feature_image",
        "media_align",
        "media_width",
        "aspect_ratio",
        "density",
        "bordered",
        "elevation",
        "font_group",
      ]),
    );
  });

  it("preserves enum choices and defaults", () => {
    expect(control("card", "variant").options).toEqual([
      "outlined",
      "subtle",
      "elevated",
      "plain",
      "accent",
    ]);
    expect(control("card", "size").options).toEqual([
      "compact",
      "regular",
      "comfortable",
    ]);
    expect(control("card", "orientation").options).toEqual([
      "vertical",
      "horizontal",
      "horizontal-reverse",
      "media-bottom",
    ]);
    expect(control("card", "variant").defaultValue).toBe("outlined");
    expect(control("card", "size").defaultValue).toBe("regular");
    expect(control("card", "orientation").defaultValue).toBe("vertical");
  });
});

describe("catalog registry: Grille", () => {
  it("uses generic article cells for the default slot", () => {
    expect(entry("grille").slotHtml).toContain("<article");
    expect(entry("grille").slots?.[0]?.description).toContain(
      "Any direct HTML element",
    );
  });

  it("exposes only the four grid props and enum values", () => {
    expect(entry("grille").controlAllowlist).toEqual([
      "desktop",
      "mobile",
      "gap",
      "color",
    ]);
    expect(control("grille", "desktop").defaultValue).toBe(3);
    expect(control("grille", "mobile").defaultValue).toBe(3);
    expect(control("grille", "gap").defaultValue).toBe("large");
    expect(control("grille", "color").defaultValue).toBe("soft");
    expect(control("grille", "gap").options).toEqual([
      "small",
      "medium",
      "large",
    ]);
    expect(control("grille", "color").options).toEqual([
      "soft",
      "muted",
      "hard",
    ]);
  });
});
