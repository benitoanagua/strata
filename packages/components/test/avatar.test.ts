import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.ts";
import { StrataAvatar } from "../src/elements/Avatar/Avatar.js";
import { strataComponentStyles } from "../src/elements/StrataBase.js";

type El = HTMLElement & { updateComplete: Promise<unknown> };

async function mount(tag: string, attrs: Record<string, string> = {}) {
  const el = document.createElement(tag) as El;
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  document.body.appendChild(el);
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

afterEach(() => (document.body.innerHTML = ""));

describe("<strata-avatar>", () => {
  it("owns its visual styles rather than relying on StrataBase", () => {
    expect(StrataAvatar.styles).not.toBe(strataComponentStyles);
    expect(
      StrataAvatar.styles.map((style) => style.cssText).join("\\n"),
    ).toContain(".strata-avatar");
    expect(strataComponentStyles.cssText).not.toContain(".strata-avatar");
  });

  it("renders initials with an accessible image label by default", async () => {
    const avatar = await mount("strata-avatar", { label: "Ana María" });
    const image = avatar.shadowRoot!.querySelector('[role="img"]')!;
    expect(image.getAttribute("aria-label")).toBe("Ana María");
    expect(image.textContent).toContain("AM");
    expect(image.querySelector("img")).toBeNull();
  });

  it("renders a photo when requested and falls back to initials on load failure", async () => {
    const avatar = await mount("strata-avatar", {
      label: "Ana María",
      src: "/ana.jpg",
      variant: "photo",
    });
    let image = avatar.shadowRoot!.querySelector("img")!;
    expect(image.getAttribute("src")).toBe("/ana.jpg");
    image.dispatchEvent(new Event("error"));
    await avatar.updateComplete;
    expect(avatar.shadowRoot!.querySelector("img")).toBeNull();
    expect(avatar.shadowRoot!.textContent).toContain("AM");
  });

  it("resets the photo failure when the source changes", async () => {
    const avatar = await mount("strata-avatar", {
      label: "Ana",
      src: "/old.jpg",
      variant: "photo",
    });
    avatar.shadowRoot!.querySelector("img")!.dispatchEvent(new Event("error"));
    await avatar.updateComplete;
    avatar.setAttribute("src", "/new.jpg");
    await avatar.updateComplete;
    expect(avatar.shadowRoot!.querySelector("img")?.getAttribute("src")).toBe(
      "/new.jpg",
    );
  });

  it("derives a single initial from a mononym", async () => {
    const avatar = await mount("strata-avatar", { label: "Carlos" });
    expect(avatar.shadowRoot!.textContent).toContain("C");
    expect(avatar.shadowRoot!.textContent).not.toContain("CA");
  });

  it("honours explicitly provided initials over the label", async () => {
    const avatar = await mount("strata-avatar", {
      label: "Ana Ríos",
      initials: "ar",
    });
    expect(avatar.shadowRoot!.textContent).toContain("AR");
    expect(avatar.shadowRoot!.textContent).not.toContain("AN");
  });

  it("falls back to a placeholder glyph when nothing identifies the person", async () => {
    const avatar = await mount("strata-avatar");
    const box = avatar.shadowRoot!.querySelector(".strata-avatar")!;
    expect(box.getAttribute("role")).toBe("presentation");
    expect(box.textContent).toContain("?");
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
  it("AuthorBox and Comment request the shared photo variant", async () => {
    const author = await mount("strata-author-box", {
      name: "Ana",
      avatar: "/ana.jpg",
    });
    const comment = await mount("strata-comment", {
      author: "Luis",
      avatar: "/luis.jpg",
    });
    const authorAvatar = author.shadowRoot!.querySelector("strata-avatar")!;
    const commentAvatar = comment.shadowRoot!.querySelector("strata-avatar")!;
    expect(authorAvatar.getAttribute("variant")).toBe("photo");
    expect(commentAvatar.getAttribute("variant")).toBe("photo");
    await (authorAvatar as El).updateComplete;
    await (commentAvatar as El).updateComplete;
    expect(
      authorAvatar.shadowRoot!.querySelector("img")?.getAttribute("src"),
    ).toBe("/ana.jpg");
    expect(
      commentAvatar.shadowRoot!.querySelector("img")?.getAttribute("src"),
    ).toBe("/luis.jpg");
  });
});
