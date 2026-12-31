import { describe, expect, it, vi } from "vitest";
import "../src/elements/index.ts";
import "../src/extras/sticky.js";
import "../src/extras/ticker.js";
import "../src/extras/ranked-list.js";
import "../src/extras/gallery.js";
import { hueForLabel, resolveHue, TAG_HUES } from "../src/utils/hue";
import { parseItems, safeHref } from "../src/utils/items";

type El = HTMLElement & { updateComplete: Promise<unknown> };
async function mount(
  tag: string,
  attrs: Record<string, string> = {},
  html = "",
) {
  const el = document.createElement(tag) as El;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.innerHTML = html;
  document.body.appendChild(el);
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

describe("taxonomy hues", () => {
  it("is deterministic, case-insensitive and never neutral for real labels", () => {
    expect(hueForLabel("Historia")).toBe(hueForLabel(" historia "));
    expect(hueForLabel("Historia")).not.toBe("neutral");
    expect(hueForLabel("")).toBe("neutral");
  });
  it("spreads labels over the whole rainbow", () => {
    const seen = new Set(
      Array.from({ length: 200 }, (_, i) => hueForLabel(`categoria-${i}`)),
    );
    expect(seen.size).toBe(TAG_HUES.length - 1);
  });
  it("falls back to neutral for unknown hues", () => {
    expect(resolveHue("magenta", "x")).toBe("neutral");
    expect(resolveHue("auto", "x")).toBe(hueForLabel("x"));
  });
  it("Badge renders its label with a deterministic taxonomy hue", async () => {
    const badge = await mount("strata-badge", {
      label: "Ciencia",
      hue: "auto",
    });
    const rendered = badge.shadowRoot!.querySelector(".strata-badge")!;
    expect(rendered.textContent).toContain("Ciencia");
    expect(rendered.className).toContain(
      `strata-hue--${hueForLabel("Ciencia")}`,
    );
  });

  it("Badge exposes an accessible pressed state for interactive chips", async () => {
    const badge = await mount("strata-badge", {
      label: "Historia",
      interactive: "",
      pressed: "",
    });
    const button =
      badge.shadowRoot!.querySelector<HTMLButtonElement>("button")!;
    expect(button.getAttribute("aria-pressed")).toBe("true");
    button.click();
  });
});

describe("items parsing", () => {
  it("accepts pipes, JSON and arrays", () => {
    expect(parseItems("a|b")).toEqual([{ label: "a" }, { label: "b" }]);
    expect(parseItems('[{"label":"a","href":"/x"}]')).toEqual([
      { label: "a", href: "/x" },
    ]);
    expect(parseItems(["a", { title: "b", url: "/b" }])).toHaveLength(2);
  });
  it("drops unsafe URLs", () => {
    expect(safeHref("javascript:alert(1)")).toBe("");
    expect(safeHref("data:text/html,x")).toBe("");
    expect(safeHref("/wiki/Page")).toBe("/wiki/Page");
    expect(safeHref("https://example.org")).toBe("https://example.org");
  });
  it("rejects obfuscated, control-character and unsupported schemes", () => {
    expect(safeHref("java script:alert(1)")).toBe("");
    expect(safeHref("java\tscript:alert(1)")).toBe("");
    expect(safeHref("JAVASCRIPT:alert(1)")).toBe("");
    expect(safeHref("Java\nScript:alert(1)")).toBe("");
    expect(safeHref("https://example.org/\u0007")).toBe("");
    expect(safeHref("ftp://example.org/")).toBe("");
    expect(safeHref("")).toBe("");
    expect(safeHref("   ")).toBe("");
    expect(safeHref(null as unknown as string)).toBe("");
    expect(safeHref(42 as unknown as string)).toBe("");
  });
  it("allows safe schemes and valid relative URLs without altering them", () => {
    expect(safeHref("http://example.org/")).toBe("http://example.org/");
    expect(safeHref("HTTPS://EXAMPLE.ORG/")).toBe("HTTPS://EXAMPLE.ORG/");
    expect(safeHref("mailto:ana@test.c")).toBe("mailto:ana@test.c");
    expect(safeHref("tel:+34600000000")).toBe("tel:+34600000000");
    expect(safeHref("/post?id=1#sec")).toBe("/post?id=1#sec");
    expect(safeHref("../sibling")).toBe("../sibling");
    expect(safeHref("#section")).toBe("#section");
  });
});

describe("news / wiki components", () => {
  it("comment emits strata-reply and shows replies only when present", async () => {
    const el = await mount(
      "strata-comment",
      { author: "Ana", date: "hoy" },
      "<p>Hola</p>",
    );
    const replies = el.shadowRoot!.querySelector(".replies") as HTMLElement;
    expect(replies.hidden).toBe(true);
    let author = "";
    el.addEventListener(
      "strata-reply",
      (e) => (author = (e as CustomEvent).detail.author),
    );
    el.shadowRoot!.querySelector<HTMLButtonElement>(".actions button")!.click();
    expect(author).toBe("Ana");
  });

  it("share copies the URL and confirms in link mode", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    const el = await mount("strata-share", {
      url: "https://e.org/a b",
      mode: "link",
    });
    const shared = vi.fn();
    el.addEventListener("strata-share", shared);
    const button = el.shadowRoot!.querySelector("strata-button")!;
    expect(button.getAttribute("icon")).toBe("carbon:copy");
    button.click();
    await Promise.resolve();
    await Promise.resolve();
    await el.updateComplete;
    expect(writeText).toHaveBeenCalledWith("https://e.org/a b");
    const status = el.shadowRoot!.querySelector(".status");
    expect(status?.textContent).toContain("Link copied");
    expect(status?.classList.contains("status--success")).toBe(true);
    expect(shared).toHaveBeenCalledOnce();
    expect((shared.mock.calls[0][0] as CustomEvent).detail).toMatchObject({
      mode: "link",
      method: "clipboard",
      url: "https://e.org/a b",
    });
  });

  it("share uses the Web Share API in native mode when available", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: share,
    });
    const el = await mount("strata-share", {
      mode: "native",
      url: "https://e.org/doc",
      title: "Doc",
      text: "Notas",
    });
    const button = el.shadowRoot!.querySelector("strata-button")!;
    expect(button.getAttribute("icon")).toBe("carbon:share");
    button.click();
    await Promise.resolve();
    await Promise.resolve();
    await el.updateComplete;
    expect(share).toHaveBeenCalledWith({
      title: "Doc",
      text: "Notas",
      url: "https://e.org/doc",
    });
    delete (navigator as { share?: unknown }).share;
  });

  it("share falls back to copying when Web Share is unavailable", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    delete (navigator as { share?: unknown }).share;
    const el = await mount("strata-share", {
      mode: "native",
      url: "https://e.org/doc",
    });
    const shared = vi.fn();
    el.addEventListener("strata-share", shared);
    el.shadowRoot!.querySelector("strata-button")!.click();
    await Promise.resolve();
    await Promise.resolve();
    await el.updateComplete;
    expect(writeText).toHaveBeenCalledWith("https://e.org/doc");
    expect((shared.mock.calls[0][0] as CustomEvent).detail.method).toBe(
      "clipboard",
    );
    expect(el.shadowRoot!.querySelector(".status")?.textContent).toContain(
      "Link copied",
    );
  });

  it("share reports clipboard errors without faking success", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("denied"));
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    const el = await mount("strata-share", {
      url: "https://e.org/a",
      mode: "link",
    });
    el.shadowRoot!.querySelector("strata-button")!.click();
    await Promise.resolve();
    await Promise.resolve();
    await el.updateComplete;
    const status = el.shadowRoot!.querySelector(".status");
    expect(status?.textContent).toContain("Could not copy link");
    expect(status?.classList.contains("status--error")).toBe(true);
  });

  it("filter-bar emits category/view/sort and uses Badge chips", async () => {
    const el = await mount("strata-filter-bar", { items: "Arte|Ciencia" });
    let detail: unknown;
    el.addEventListener(
      "strata-change",
      (e) => (detail = (e as CustomEvent).detail.value),
    );
    const chips = el.shadowRoot!.querySelectorAll<HTMLElement>("strata-badge");
    expect(chips).toHaveLength(3);
    chips[2].click();
    await el.updateComplete;
    expect(detail).toEqual({
      category: "Ciencia",
      view: "list",
      sort: "desc",
      search: "",
      filters: {},
    });
    expect(
      Array.from(chips).filter((chip) => chip.hasAttribute("pressed")),
    ).toHaveLength(1);
  });

  it("ranked-list numbers items and supports variant none", async () => {
    const el = await mount("strata-ranked-list", { items: "a|b|c" });
    expect(el.shadowRoot!.querySelectorAll(".rank")).toHaveLength(3);
    el.setAttribute("variant", "none");
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("ol")).toBeNull();
  });

  it("index-list renders grouped links and ignores malformed JSON", async () => {
    const el = await mount("strata-index-list", {
      groups: JSON.stringify([
        { heading: "A", items: [{ label: "Alfa", href: "/a" }] },
      ]),
    });
    expect(el.shadowRoot!.querySelector("a")?.getAttribute("href")).toBe("/a");
    el.setAttribute("groups", "{nope");
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll("section")).toHaveLength(0);
  });

  it("quote links its source only when safe", async () => {
    const el = await mount(
      "strata-quote",
      { cite: "X", source: "javascript:1" },
      "texto",
    );
    expect(el.shadowRoot!.querySelector("cite a")).toBeNull();
  });

  it("article-header and entry omit unsafe images and render Entry taxonomy as Badge", async () => {
    const h = await mount("strata-article-header", {
      heading: "T",
      image: "javascript:1",
    });
    expect(h.shadowRoot!.querySelector("img")).toBeNull();
    const e = await mount("strata-entry", {
      heading: "Crónica",
      href: "javascript:1",
      category: "Historia",
      tags: "Agua|Valles",
    });
    expect(e.shadowRoot!.querySelector("h3 a")).toBeNull();
    const badges = e.shadowRoot!.querySelectorAll("strata-badge");
    expect(badges).toHaveLength(3);
    expect(badges[0].getAttribute("label")).toBe("Historia");
    expect(badges[1].getAttribute("label")).toBe("Agua");
  });

  it("ticker never auto-advances unless interval is set", async () => {
    const el = (await mount("strata-ticker", { items: "a|b" })) as El & {
      timer?: unknown;
    };
    expect(el.timer).toBeUndefined();
  });
});
