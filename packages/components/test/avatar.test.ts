import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.ts";
import { StrataAvatar } from "../src/elements/Avatar/Avatar.js";
import { strataComponentStyles } from "../src/elements/StrataBase.js";
import { resolveInitials } from "../src/utils/initials.js";

type El = HTMLElement & { updateComplete: Promise<unknown> };

async function mount(tag: string, attrs: Record<string, string> = {}) {
  const el = document.createElement(tag) as El;
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  document.body.appendChild(el);
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

const box = (avatar: El) => avatar.shadowRoot!.querySelector(".strata-avatar")!;
const photo = (avatar: El) => avatar.shadowRoot!.querySelector("img");
const initials = (avatar: El) =>
  avatar.shadowRoot!.querySelector(".strata-avatar span")?.textContent;

afterEach(() => (document.body.innerHTML = ""));

describe("resolveInitials", () => {
  it("takes the first and last name initials, uppercased", () => {
    expect(resolveInitials("Ada Lovelace")).toBe("AL");
    expect(resolveInitials("Jean Luc Picard")).toBe("JP");
    expect(resolveInitials("María José")).toBe("MJ");
  });

  it("keeps a single initial for mononyms", () => {
    expect(resolveInitials("Carlos")).toBe("C");
    expect(resolveInitials("carlos")).toBe("C");
  });

  it("tolerates repeated whitespace", () => {
    expect(resolveInitials("  Ana    María  ")).toBe("AM");
  });

  it("supports Unicode accents and combining marks", () => {
    expect(resolveInitials("Álvaro Nuñez")).toBe("ÁN");
    // Decomposed e + combining acute and ñ: grapheme-aware, never split.
    expect(resolveInitials("Jose\u0301 Luis Pen\u0303a")).toBe("JP");
  });

  it("honours the explicit override over the name", () => {
    expect(resolveInitials("Ada Lovelace", "ar")).toBe("AR");
    expect(resolveInitials("Ada Lovelace", " al ")).toBe("AL");
    expect(resolveInitials("", "AL")).toBe("AL");
  });

  it("caps the override at two characters", () => {
    expect(resolveInitials("Any Name", "ALP")).toBe("AL");
  });

  it("falls back to a placeholder when nothing identifies the person", () => {
    expect(resolveInitials("")).toBe("?");
    expect(resolveInitials("   ")).toBe("?");
  });
});

describe("<strata-avatar>", () => {
  it("owns its visual styles rather than relying on StrataBase", () => {
    expect(StrataAvatar.styles).not.toBe(strataComponentStyles);
    expect(
      StrataAvatar.styles.map((style) => style.cssText).join("\\n"),
    ).toContain(".strata-avatar");
    expect(strataComponentStyles.cssText).not.toContain(".strata-avatar");
  });

  it("defaults to auto resolution: initials when no src is given", async () => {
    const avatar = await mount("strata-avatar", { label: "Ana María" });
    expect(avatar.getAttribute("variant")).toBe("auto");
    const image = box(avatar);
    expect(image.getAttribute("role")).toBe("img");
    expect(image.getAttribute("aria-label")).toBe("Ana María");
    expect(initials(avatar)).toBe("AM");
    expect(photo(avatar)).toBeNull();
  });

  it("defaults to auto resolution: the photo when src is given", async () => {
    const avatar = await mount("strata-avatar", {
      label: "Ada Lovelace",
      src: "/ada.jpg",
    });
    const image = photo(avatar);
    expect(image?.getAttribute("src")).toBe("/ada.jpg");
    // The container owns the accessible name; the photo stays decorative.
    expect(box(avatar).getAttribute("aria-label")).toBe("Ada Lovelace");
    expect(image?.getAttribute("alt")).toBe("");
    expect(initials(avatar)).toBeUndefined();
  });

  it("treats a whitespace-only src as no source", async () => {
    const avatar = await mount("strata-avatar", {
      label: "Ada Lovelace",
      src: "   ",
    });
    expect(photo(avatar)).toBeNull();
    expect(initials(avatar)).toBe("AL");
  });

  it("variant=initials ignores the source", async () => {
    const avatar = await mount("strata-avatar", {
      label: "Ada Lovelace",
      src: "/ada.jpg",
      variant: "initials",
    });
    expect(photo(avatar)).toBeNull();
    expect(initials(avatar)).toBe("AL");
  });

  it("variant=photo renders the photograph", async () => {
    const avatar = await mount("strata-avatar", {
      label: "Ada Lovelace",
      src: "/ada.jpg",
      variant: "photo",
    });
    expect(photo(avatar)?.getAttribute("src")).toBe("/ada.jpg");
  });

  it("falls back to initials when the photo fails to load (auto)", async () => {
    const avatar = await mount("strata-avatar", {
      label: "Ana María",
      src: "/ana.jpg",
    });
    expect(photo(avatar)).toBeTruthy();
    photo(avatar)!.dispatchEvent(new Event("error"));
    await avatar.updateComplete;
    expect(photo(avatar)).toBeNull();
    expect(initials(avatar)).toBe("AM");
    // The accessible identity survives the failure.
    expect(box(avatar).getAttribute("aria-label")).toBe("Ana María");
  });

  it("falls back to initials when the photo fails to load (photo)", async () => {
    const avatar = await mount("strata-avatar", {
      label: "Ana María",
      src: "/ana.jpg",
      variant: "photo",
    });
    photo(avatar)!.dispatchEvent(new Event("error"));
    await avatar.updateComplete;
    expect(photo(avatar)).toBeNull();
    expect(initials(avatar)).toBe("AM");
  });

  it("recovers when the source changes after a failure", async () => {
    const avatar = await mount("strata-avatar", {
      label: "Ana",
      src: "/old.jpg",
    });
    photo(avatar)!.dispatchEvent(new Event("error"));
    await avatar.updateComplete;
    expect(initials(avatar)).toBe("A");
    avatar.setAttribute("src", "/new.jpg");
    await avatar.updateComplete;
    expect(photo(avatar)?.getAttribute("src")).toBe("/new.jpg");
  });

  it("recovers when the variant changes after a failure", async () => {
    const avatar = await mount("strata-avatar", {
      label: "Ana",
      src: "/ana.jpg",
      variant: "photo",
    });
    photo(avatar)!.dispatchEvent(new Event("error"));
    await avatar.updateComplete;
    avatar.setAttribute("variant", "initials");
    await avatar.updateComplete;
    expect(initials(avatar)).toBe("A");
    avatar.setAttribute("variant", "photo");
    await avatar.updateComplete;
    expect(photo(avatar)?.getAttribute("src")).toBe("/ana.jpg");
  });

  it("updates the fallback and the accessible name when the label changes", async () => {
    const avatar = await mount("strata-avatar", { label: "Ana Beltrán" });
    expect(initials(avatar)).toBe("AB");
    expect(box(avatar).getAttribute("aria-label")).toBe("Ana Beltrán");
    avatar.setAttribute("label", "Carlos Méndez");
    await avatar.updateComplete;
    expect(initials(avatar)).toBe("CM");
    expect(box(avatar).getAttribute("aria-label")).toBe("Carlos Méndez");
  });

  it("honours explicitly provided initials over the label", async () => {
    const avatar = await mount("strata-avatar", {
      label: "Ana Ríos",
      initials: "ar",
    });
    expect(initials(avatar)).toBe("AR");
    expect(initials(avatar)).not.toBe("AN");
  });

  it("updates the fallback when the initials override changes", async () => {
    const avatar = await mount("strata-avatar", { label: "Ana Ríos" });
    expect(initials(avatar)).toBe("AR");
    avatar.setAttribute("initials", "jp");
    await avatar.updateComplete;
    expect(initials(avatar)).toBe("JP");
  });

  it("derives a single initial from a mononym", async () => {
    const avatar = await mount("strata-avatar", { label: "Carlos" });
    expect(initials(avatar)).toBe("C");
  });

  it("derives initials from compound and accented names", async () => {
    const compound = await mount("strata-avatar", {
      label: "Ana María Ríos",
    });
    expect(initials(compound)).toBe("AR");
    const accented = await mount("strata-avatar", { label: "Álvaro Nuñez" });
    expect(initials(accented)).toBe("ÁN");
  });

  it("falls back to a placeholder glyph when nothing identifies the person", async () => {
    const avatar = await mount("strata-avatar");
    const container = box(avatar);
    expect(container.getAttribute("role")).toBe("presentation");
    expect(container.hasAttribute("aria-label")).toBe(false);
    expect(initials(avatar)).toBe("?");
    // The placeholder is visual content, never an announcement.
    expect(container.querySelector("span")?.hasAttribute("aria-hidden")).toBe(
      true,
    );
  });

  it("prefers alt over label for the accessible name", async () => {
    const avatar = await mount("strata-avatar", {
      label: "Ada Lovelace",
      alt: "Retrato de Ada",
      src: "/ada.jpg",
    });
    expect(box(avatar).getAttribute("aria-label")).toBe("Retrato de Ada");
    expect(photo(avatar)?.getAttribute("alt")).toBe("");
  });

  it("exposes small and large size variants", async () => {
    const small = await mount("strata-avatar", {
      label: "Ana",
      size: "small",
    });
    const large = await mount("strata-avatar", {
      label: "Ana",
      size: "large",
    });
    expect(small.getAttribute("size")).toBe("small");
    expect(large.getAttribute("size")).toBe("large");
  });
});

describe("avatar composition", () => {
  it("AuthorBox resolves the photo automatically from the avatar URL", async () => {
    const author = await mount("strata-author-box", {
      name: "Ana",
      avatar: "/ana.jpg",
    });
    const authorAvatar = author.shadowRoot!.querySelector("strata-avatar")!;
    // No explicit variant is requested by the template any more: the auto
    // default resolves the photo on its own.
    expect(["auto", null].includes(authorAvatar.getAttribute("variant"))).toBe(
      true,
    );
    await (authorAvatar as El).updateComplete;
    expect(
      authorAvatar.shadowRoot!.querySelector("img")?.getAttribute("src"),
    ).toBe("/ana.jpg");
  });

  it("AuthorBox falls back to initials when no avatar URL is given", async () => {
    const author = await mount("strata-author-box", { name: "Ana Beltrán" });
    const authorAvatar = author.shadowRoot!.querySelector("strata-avatar")!;
    await (authorAvatar as El).updateComplete;
    expect(authorAvatar.shadowRoot!.querySelector("img")).toBeNull();
    expect(authorAvatar.shadowRoot!.textContent).toContain("AB");
  });

  it("Comment resolves the photo automatically from the avatar URL", async () => {
    const comment = await mount("strata-comment", {
      author: "Luis",
      avatar: "/luis.jpg",
    });
    const commentAvatar = comment.shadowRoot!.querySelector("strata-avatar")!;
    expect(["auto", null].includes(commentAvatar.getAttribute("variant"))).toBe(
      true,
    );
    await (commentAvatar as El).updateComplete;
    expect(
      commentAvatar.shadowRoot!.querySelector("img")?.getAttribute("src"),
    ).toBe("/luis.jpg");
  });

  it("Comment falls back to initials when no avatar URL is given", async () => {
    const comment = await mount("strata-comment", { author: "Luis" });
    const commentAvatar = comment.shadowRoot!.querySelector("strata-avatar")!;
    await (commentAvatar as El).updateComplete;
    expect(commentAvatar.shadowRoot!.querySelector("img")).toBeNull();
    expect(commentAvatar.shadowRoot!.textContent).toContain("L");
  });
});
