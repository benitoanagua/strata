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
  it.each(["card", "overlay", "grille"])(
    "%s receives a rich preview fixture",
    (id) => {
      expect(usesRichPreviewFixture(id)).toBe(true);
    },
  );

  it.each(["button", "dialog", "accordion"])(
    "%s uses standard source defaults",
    (id) => {
      expect(usesRichPreviewFixture(id)).toBe(false);
    },
  );

  it("seeds a rich Card fixture without mutating source defaults", () => {
    const defaults = {
      is_media: false,
      show_excerpt: false,
      show_meta: false,
      show_category: false,
    };
    expect(initialPlaygroundValues("card", defaults)).toEqual({
      is_media: true,
      show_excerpt: true,
      show_meta: true,
      show_category: true,
    });
    expect(defaults).toEqual({
      is_media: false,
      show_excerpt: false,
      show_meta: false,
      show_category: false,
    });
  });

  it("seeds Overlay metadata while keeping reset values source-defaulted", () => {
    expect(
      initialPlaygroundValues("overlay", {
        show_meta: false,
        show_category: false,
      }),
    ).toEqual({ show_meta: true, show_category: true });
  });

  it("keeps Grille column counts integral and within the 1–6 contract", () => {
    expect(normalizePlaygroundValue("grille", "desktop", 0)).toBe(1);
    expect(normalizePlaygroundValue("grille", "mobile", 7)).toBe(6);
    expect(normalizePlaygroundValue("grille", "desktop", 2.6)).toBe(3);
    expect(normalizePlaygroundValue("grille", "desktop", "invalid")).toBe(1);
    expect(normalizePlaygroundValue("card", "heading", 7)).toBe(7);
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
    expect(allowsCatalogControl(entry("card"), "media_align")).toBe(true);
    expect(allowsCatalogControl(entry("card"), "density")).toBe(false);
    expect(allowsCatalogControl(entry("card"), "bordered")).toBe(false);
    expect(allowsCatalogControl(entry("overlay"), "font_group")).toBe(false);
    expect(allowsCatalogControl(entry("grille"), "gap")).toBe(true);
    expect(allowsCatalogControl(entry("grille"), "debug")).toBe(false);
  });
});

describe("catalog registry: Card", () => {
  it("restricts controls to the mirrored card props", () => {
    expect(entry("card").controlAllowlist).toEqual(
      expect.arrayContaining([
        "title",
        "url",
        "feature_image",
        "tag_name",
        "author_name",
        "published_at",
        "reading_time",
        "excerpt",
        "media_align",
        "media_width",
        "aspect_ratio",
        "inline_mobile",
        "monochrome",
      ]),
    );
    expect(entry("card").controlAllowlist).not.toEqual(
      expect.arrayContaining([
        "density",
        "bordered",
        "elevation",
        "font_group",
      ]),
    );
    expect(control("card", "monochrome").defaultValue).toBe(true);
  });

  it("preserves enum choices and defaults", () => {
    expect(control("card", "media_align").options).toEqual([
      "left",
      "right",
      "bottom",
    ]);
    expect(control("card", "media_width").options).toEqual([
      "is-full",
      "is-half",
      "is-two-fifths",
      "is-one-third",
      "is-one-quarter",
      "is-one-fifth",
    ]);
    expect(control("card", "aspect_ratio").options).toEqual([
      "monitor",
      "square",
      "video",
    ]);
    expect(control("card", "heading").defaultValue).toBe(3);
    expect(control("card", "media_width").defaultValue).toBe("is-half");
    expect(control("card", "aspect_ratio").defaultValue).toBe("monitor");
    expect(control("card", "media_align").defaultValue).toBe("left");
    expect(control("card", "inline_mobile").defaultValue).toBe(false);
  });
});

describe("catalog registry: Overlay", () => {
  it("restricts controls to supported presentation and post fields", () => {
    expect(entry("overlay").controlAllowlist).toEqual(
      expect.arrayContaining([
        "title",
        "url",
        "feature_image",
        "image_alt",
        "tag_name",
        "tag_url",
        "author_name",
        "published_at",
        "reading_time",
        "aspect_ratio",
        "monochrome",
        "align",
        "position",
      ]),
    );
    // Theme colors always inherit the active design tokens; there is no
    // theme/fill/is_dark control surface.
    expect(entry("overlay").controlAllowlist).not.toEqual(
      expect.arrayContaining(["theme", "box", "fill", "is_dark", "font_group"]),
    );
    expect(control("overlay", "monochrome").defaultValue).toBe(true);
  });

  it("preserves enum choices and defaults", () => {
    expect(control("overlay", "align").options).toEqual([
      "start",
      "center",
      "end",
    ]);
    expect(control("overlay", "position").options).toEqual([
      "top",
      "center",
      "bottom",
    ]);
    expect(control("overlay", "aspect_ratio").options).toEqual([
      "square",
      "video",
      "monitor",
    ]);
    expect(control("overlay", "heading").defaultValue).toBe(2);
    expect(control("overlay", "aspect_ratio").defaultValue).toBe("monitor");
    expect(control("overlay", "position").defaultValue).toBe("center");
    expect(control("overlay", "align").defaultValue).toBe("center");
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
