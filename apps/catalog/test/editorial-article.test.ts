import { mount, unmount } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import "@strata-design-system/components";
import "@strata-design-system/components/extras/sticky";
import EditorialArticle from "../src/lib/scenarios/EditorialArticle.svelte";
import { editorialWorkflow } from "../src/lib/demo-data";

const story = editorialWorkflow.editorialItems[0];

let host: HTMLDivElement | undefined;
let app: ReturnType<typeof mount> | undefined;

const tick = () => new Promise((r) => setTimeout(r, 0));

async function render() {
  host = document.createElement("div");
  document.body.appendChild(host);
  app = mount(EditorialArticle, { target: host });
  // Let custom elements upgrade and Lit finish its first render.
  await tick();
  await tick();
  return host;
}

const q = <T extends Element = HTMLElement>(
  sel: string,
  root: ParentNode = document,
) => root.querySelector(sel) as T | null;
const qa = (sel: string, root: ParentNode = document) =>
  [...root.querySelectorAll(sel)] as HTMLElement[];

afterEach(async () => {
  if (app) await unmount(app);
  host?.remove();
  app = undefined;
  host = undefined;
});

describe("EditorialArticle scenario", () => {
  it("renders the editorial header with cover, single metadata line and share", async () => {
    const el = await render();
    const header = q<any>("strata-article-header", el);
    expect(header).not.toBeNull();
    expect(header.category).toBe(story.category);
    expect(header.heading).toBe(story.title);
    expect(header.deck).toBe(story.summary);
    expect(header.author).toBe(story.author.name);
    expect(header.date).toBe(story.updatedAt);
    expect(header.meta).toContain("min de lectura");
    expect(header.image).toBeTruthy();
    expect(header.imageAlt).toBeTruthy();
    expect(header.caption).toBeTruthy();

    // Metadata is not duplicated: the scenario adds no standalone meta row.
    expect(q("strata-meta", el)).toBeNull();
    expect(q("strata-tag-list", el)).toBeNull();

    const share = q<any>(".share-slot strata-share", el);
    expect(share).not.toBeNull();
    expect(share.networks).toContain("copy");
    expect(share.networks).toContain("email");
    expect(share.url).toContain(story.slug);
  });

  it("builds a readable body with H2/H3 hierarchy, quotes and no placeholders", async () => {
    const el = await render();
    const body = q("#article-body", el);
    expect(body).not.toBeNull();

    const h2 = qa("h2", body!);
    const h3 = qa("h3", body!);
    expect(h2.map((h) => h.id)).toEqual([
      "contexto",
      "diagnostico",
      "validacion",
      "regularizacion",
    ]);
    expect(h3.map((h) => h.id)).toEqual(["documentos", "alcance"]);
    // First heading inside the article is an H2 — no skipped levels.
    expect(body!.querySelector("h1")).toBeNull();

    const quotes = qa("strata-quote", body!);
    expect(quotes).toHaveLength(2);
    expect(quotes.some((x) => x.getAttribute("variant") === "pull")).toBe(true);
    expect((quotes[0] as any).cite).toBeTruthy();

    expect(qa(".ph, .ph-tall", el)).toHaveLength(0);
    expect(body!.querySelectorAll("ul, ol")).not.toHaveLength(0);
  });

  it("renders a real gallery with captioned, credited images", async () => {
    const el = await render();
    const gallery = q<any>("strata-gallery", el);
    expect(gallery).not.toBeNull();
    const figures = qa("figure", gallery!);
    expect(figures.length).toBeGreaterThanOrEqual(3);
    for (const fig of figures) {
      const img = fig.querySelector("img");
      expect(img?.getAttribute("alt")?.length).toBeGreaterThan(0);
      expect(fig.querySelector("figcaption")?.textContent).toMatch(/Fig\./);
    }
    // No broken or empty slots: every figure carries an http(s) source.
    for (const img of qa("img", gallery!)) {
      expect(img.getAttribute("src")).toMatch(/^https:\/\//);
    }
  });

  it("scopes the TOC to the reading column only", async () => {
    const el = await render();
    const body = q("#article-body", el)!;
    const toc = q<any>("strata-toc", el);
    expect(toc).not.toBeNull();
    expect(toc.target).toBe("#article-body");
    expect(toc.levels).toBe("2-3");
    expect(toc.collapsible).toBe(true);

    // Related headings and card titles live outside the TOC target.
    const flow = q("#article-flow", el)!;
    expect(flow.contains(q(".related", el))).toBe(true);
    expect(body.contains(q(".related", el))).toBe(false);
    expect(qa("h2", body).map((h) => h.id)).not.toContain("related-title");
    expect(qa("h3", body)).toHaveLength(2);
  });

  it("pins the index with strata-sticky inside the start rail", async () => {
    const el = await render();
    const pin = q<any>("strata-sticky.toc-pin", el);
    expect(pin).not.toBeNull();
    expect(pin.getAttribute("slot")).toBe("aside-start");
    expect(pin.position).toBe("top");
    expect(Number(pin.offset)).toBeGreaterThan(0);
    // Sticky disengages below the reading-layout width so the stacked
    // mobile index never floats mid-page.
    expect(Number(pin.minWidth)).toBeGreaterThanOrEqual(768);
    const toc = q<any>("strata-toc", pin!);
    expect(toc).not.toBeNull();
    expect(toc.target).toBe("#article-body");
  });

  it("has no switch or reading-mode control; the article opens with its header", async () => {
    const el = await render();
    expect(q("strata-switch", el)).toBeNull();
    const scenario = q(".scenario-article", el)!;
    // First meaningful child is the reading progress, then the header —
    // no toolbar row separates them.
    expect(q(".article-tools", el)).toBeNull();
    expect(q("strata-article-header", scenario)).not.toBeNull();
    // Progress remains a standalone, labelled element.
    const progress = q<any>("strata-reading-progress", el);
    expect(progress).not.toBeNull();
    expect(progress.label).toBeTruthy();
  });

  it("wires progress and back-to-top to the full article flow", async () => {
    const el = await render();
    expect(q<any>("strata-reading-progress", el)?.target).toBe("#article-flow");
    expect(q<any>("strata-back-to-top", el)?.target).toBe("#article-flow");
  });

  it("renders author box with real metadata and social links", async () => {
    const el = await render();
    const box = q<any>("strata-author-box", el);
    expect(box).not.toBeNull();
    expect(box.name).toBe(story.author.name);
    expect(box.meta).toContain(story.author.role);
    expect(box.meta).toContain(story.author.organization);
    expect(box.meta).toContain(`${story.author.articleCount} artículos`);
    expect(box.description).toBe(story.author.bio);
    expect(box.href).toContain(story.author.id);
    // Avatar resolves to initials: no invented photo URL is passed.
    expect(box.avatar ?? "").toBe("");
  });

  it("lists related published articles excluding the current one", async () => {
    const el = await render();
    const cards = qa(".related strata-card", el);
    expect(cards.length).toBeGreaterThanOrEqual(1);
    const titles = cards.map(
      (c) => c.querySelector(".related-name")?.textContent,
    );
    expect(titles).not.toContain(story.title);
    for (const card of cards) {
      expect((card as any).url).toMatch(/^\/articulos\//);
      expect(
        card.querySelector(".related-summary")?.textContent?.length,
      ).toBeGreaterThan(20);
      expect(card.querySelector(".related-meta")?.textContent).toBeTruthy();
    }
  });

  it("navigates only to real neighbours — no fictitious previous link", async () => {
    const el = await render();
    const nav = q<any>("strata-article-nav", el);
    expect(nav).not.toBeNull();
    expect(nav.next).toBe(editorialWorkflow.editorialItems[1].title);
    expect(nav.nextHref).toContain(editorialWorkflow.editorialItems[1].slug);
    expect(nav.prev).toBe("");
    expect(nav.prevHref).toBe("");
  });

  it("keeps share, related and navigation visible without secondary toggles", async () => {
    const el = await render();
    expect(q(".share-slot strata-share", el)).not.toBeNull();
    expect(q(".related", el)).not.toBeNull();
    expect(q("strata-toc", el)).not.toBeNull();
    expect(q("strata-reading-progress", el)).not.toBeNull();
    // Core reading content and navigation remain.
    expect(q("#article-body .strata-prose", el)).not.toBeNull();
    expect(q("strata-author-box", el)).not.toBeNull();
    expect(q("strata-article-nav", el)).not.toBeNull();
  });
});
