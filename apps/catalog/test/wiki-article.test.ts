import { mount, unmount } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import "@strata-design-system/components";
import "@strata-design-system/components/extras/sticky";
import WikiArticle from "../src/lib/scenarios/WikiArticle.svelte";
import { wikiArticle } from "../src/lib/demo-data";

const d = wikiArticle;

let host: HTMLDivElement | undefined;
let app: ReturnType<typeof mount> | undefined;

const tick = () => new Promise((r) => setTimeout(r, 0));

async function render() {
  host = document.createElement("div");
  document.body.appendChild(host);
  app = mount(WikiArticle, { target: host });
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

async function setProfile(el: HTMLElement, id: string) {
  const select = q<any>("strata-select", el);
  select?.dispatchEvent(
    new CustomEvent("strata-change", {
      bubbles: true,
      composed: true,
      detail: { value: id },
    }),
  );
  await tick();
  await tick();
}

afterEach(async () => {
  if (app) await unmount(app);
  host?.remove();
  app = undefined;
  host = undefined;
});

describe("WikiArticle scenario", () => {
  it("renders the governed header with grouped metadata", async () => {
    const el = await render();
    const header = q<any>("strata-page-header", el);
    expect(header).not.toBeNull();
    expect(header.heading).toBe(d.article.title);
    // The summary appears once: as the header subheading, not repeated in body.
    expect(header.subheading).toBe(d.article.summary);

    const breadcrumb = q<any>("strata-breadcrumb", el);
    expect(breadcrumb).not.toBeNull();
    expect(breadcrumb.items).toContain(d.article.category);
    expect(breadcrumb.items).toContain(d.article.title);

    const badges = qa("strata-badge", el);
    const editorialBadge = badges.find((b) => (b as any).label === "Publicado");
    expect((editorialBadge as any)?.tone).toBe("success");

    const groups = q("strata-description-list", el)!;
    expect(groups).not.toBeNull();
    expect((groups as any).label).toBe("Metadatos del artículo");
    const text = groups.textContent ?? "";
    for (const expected of [
      "Tipo",
      "Procedimiento",
      "Versión",
      `v${d.version.number} publicada`,
      "Audiencia",
      d.article.author,
      "Publicación",
      d.article.publishedAt,
      "Última revisión",
      d.article.lastReviewAt,
    ]) {
      expect(text).toContain(expected);
    }
  });

  it("shows the overdue-review banner and the synthetic-data notice", async () => {
    const el = await render();
    // The synthetic-data notice is a prose-native blockquote callout.
    const notice = qa("blockquote", el).find((b) =>
      b.textContent?.includes("datos son sintéticos"),
    );
    expect(notice).not.toBeNull();
    const alerts = qa<any>("strata-alert", el);
    expect(alerts.some((a) => (a as any).tone === "warning")).toBe(true);
    const warning = alerts.find((a) => (a as any).tone === "warning");
    expect(warning?.message).toContain(d.article.nextReviewAt);
    expect(warning?.message).toContain("audiencia autorizada");
  });

  it("separates editorial state from source validation states", async () => {
    const el = await render();
    const body = q("#wiki-article-body", el)!;
    const sourceBadges = qa("strata-badge", el).filter((b) =>
      ["Provisional", "Confirmado", "Oficial"].includes((b as any).label ?? ""),
    );
    expect(sourceBadges.length).toBeGreaterThanOrEqual(4);
    expect(body.textContent).not.toContain("Publicado");
  });

  it("renders applicability inside a card with description-list rows", async () => {
    const el = await render();
    const card = q<any>("strata-card.wiki-applicability", el);
    expect(card).not.toBeNull();
    const heading = q<any>("strata-section-header", card!);
    expect(heading?.heading).toBe("Contexto técnico y aplicabilidad");
    const dl = q<any>("strata-description-list", card!);
    expect(dl).not.toBeNull();
    expect(dl.label).toBe("Contexto técnico y aplicabilidad");
    expect(dl.divider).toBe(true);
    const cells = qa("div", dl!);
    expect(cells).toHaveLength(6);
    const text = dl!.textContent ?? "";
    for (const expected of [
      "Oracle E-Business Suite",
      "PROD",
      "Producción",
      "R12.2",
      "Inventory (INV)",
    ]) {
      expect(text).toContain(expected);
    }
  });

  it("scopes progress, reading time and TOC to the knowledge body only", async () => {
    const el = await render();
    const body = q("#wiki-article-body", el)!;
    expect(body).not.toBeNull();
    expect(q<any>("strata-reading-progress", el)?.target).toBe(
      "#wiki-article-body",
    );
    expect(q<any>("strata-reading-time", el)?.target).toBe(
      "#wiki-article-body",
    );
    const toc = q<any>("strata-toc", el);
    expect(toc.target).toBe("#wiki-article-body");
    expect(toc.levels).toBe("2-3");

    expect(body.contains(q(".wiki-rail", el))).toBe(false);
    expect(body.contains(q("#wiki-versions", el))).toBe(false);
    expect(body.contains(q(".wiki-actions", el))).toBe(false);

    const h2 = qa("h2", body).map((h) => h.id);
    expect(h2).toEqual([
      "contexto",
      "diagnostico",
      "conciliacion",
      "interfaces",
      "evidencia",
      "cierre",
      "wiki-references-heading",
    ]);
    expect(qa("h3", body).length).toBeGreaterThan(0);
    expect(body.querySelector("h1")).toBeNull();
    const header = q<any>("strata-page-header", el);
    expect(header?.shadowRoot?.querySelectorAll("h1")).toHaveLength(1);
    // Section headers outside the body keep real heading semantics.
    const sectionHeaders = qa<any>("strata-section-header", el);
    expect(sectionHeaders.map((s) => s.heading)).toEqual(
      expect.arrayContaining([
        "Contexto técnico y aplicabilidad",
        "Historial de versiones",
        "Procedencia",
      ]),
    );
    expect(sectionHeaders.every((s) => Number(s.level) === 2)).toBe(true);
  });

  it("wraps the TOC in a collapsible panel pinned by strata-sticky", async () => {
    const el = await render();
    const pin = q<any>(".wiki-toc-pin", el);
    expect(pin).not.toBeNull();
    expect(Number(pin.minWidth)).toBeGreaterThanOrEqual(768);
    const item = q<any>(".wiki-toc-accordion strata-accordion-item", el);
    expect(item).not.toBeNull();
    expect(item.open).toBe(true);
    const toc = q<any>("strata-toc", item!);
    expect(toc).not.toBeNull();
  });

  it("has rich body blocks: lists, table, code and citations", async () => {
    const el = await render();
    const body = q("#wiki-article-body", el)!;
    expect(qa("ul", body).length).toBeGreaterThanOrEqual(2);
    // The body is prose-native: semantic HTML only, no visual components.
    expect(qa("strata-data-table", body)).toHaveLength(0);
    expect(qa("strata-code-block", body)).toHaveLength(0);
    expect(qa("strata-cite", body)).toHaveLength(0);
    expect(qa("strata-references", body)).toHaveLength(0);
    expect(qa("strata-alert", body)).toHaveLength(0);
    // Semantic table with caption and scoped headers.
    const table = body.querySelector("table")!;
    expect(table.querySelector("caption")?.textContent).toContain(
      "conciliación",
    );
    expect(table.querySelectorAll("thead th[scope='col']")).toHaveLength(3);
    expect(table.querySelectorAll("tbody tr")).toHaveLength(4);
    // SQL is presented as pre/code content, never executed.
    const code = body.querySelector("pre code")!;
    expect(code.textContent).toContain("mtl_transactions");
    // Numbered citations link to uniquely identified references.
    const cites = qa('sup a[href^="#ref-"]', body);
    expect(cites.length).toBeGreaterThanOrEqual(5);
    const refs = qa("#wiki-article-body li[id^='ref-']", body);
    expect(refs.length).toBe(4);
    const refIds = new Set(refs.map((r) => r.id));
    expect(refIds.size).toBe(4);
    for (const cite of cites) {
      expect(refIds.has(cite.getAttribute("href")!.slice(1))).toBe(true);
    }
    // Editorial callouts are blockquotes.
    expect(qa("blockquote", body).length).toBeGreaterThanOrEqual(2);
  });

  it("never uses fictitious destinations", async () => {
    const el = await render();
    for (const a of qa("a", el)) {
      const href = a.getAttribute("href") ?? "";
      expect(href === "" || href.startsWith("#/") || href.startsWith("#")).toBe(
        true,
      );
      expect(href).not.toBe("#");
    }
    expect(q("strata-article-nav", el)).toBeNull();
  });

  it("hides inaccessible sources behind the safe message", async () => {
    const el = await render();
    const rail = q(".wiki-rail", el)!;
    expect(rail.textContent).toContain("Fuente no disponible para ti");
    const hidden = d.sources.find((s) => s.access === "unavailable")!;
    expect(rail.textContent).not.toContain(hidden.title);
    expect(rail.textContent).not.toContain(hidden.reference);
  });

  it("groups rail content into collapsible sections with counters", async () => {
    const el = await render();
    const rail = q(".wiki-rail", el)!;
    const groups = qa(".wiki-groups strata-accordion-item", rail);
    // Fuentes + Activos + Evidencias + Casos + Conversaciones + Artículos.
    expect(groups).toHaveLength(6);
    const headers = groups.map(
      (g) => g.querySelector('[slot="header"]')?.textContent ?? "",
    );
    expect(headers[0]).toContain(`Fuentes y evidencias · ${d.sources.length}`);
    for (const label of [
      "Activos",
      "Evidencias",
      "Casos",
      "Conversaciones",
      "Artículos relacionados",
    ]) {
      expect(headers.some((h) => h.startsWith(label))).toBe(true);
    }
    // Sources group starts expanded; relation groups start collapsed.
    expect((groups[0] as any).open).toBe(true);
    expect((groups[1] as any).open).toBe(false);
    expect(rail.textContent).toContain("Acceso: disponible");
    expect(rail.textContent).toContain("no conceden acceso");
  });

  it("lists sources and relations as strata-list rows", async () => {
    const el = await render();
    const rail = q(".wiki-rail", el)!;
    const lists = qa("strata-list", rail);
    // One list per accordion group: sources + five relation kinds.
    expect(lists).toHaveLength(6);
    const items = qa("strata-list-item", rail);
    expect(items).toHaveLength(d.sources.length + d.relations.length);
    // Every related resource title is rendered.
    for (const relation of d.relations) {
      expect(rail.textContent).toContain(relation.title);
    }
    for (const source of d.sources.filter((s) => s.access === "available")) {
      expect(rail.textContent).toContain(source.title);
    }
    // Validation states surface as toned badges in the trailing region.
    const trailingBadges = qa('[slot="trailing"]', rail);
    expect(trailingBadges.length).toBeGreaterThanOrEqual(4);
    const tones = trailingBadges.map((b) => (b as any).tone);
    expect(tones).toEqual(expect.arrayContaining(["warning", "info"]));
  });

  it("marks the consulted version as vigente in the history", async () => {
    const el = await render();
    const versions = q("#wiki-versions", el)!;
    const items = qa("strata-accordion-item", versions);
    expect(items).toHaveLength(d.versions.length);
    expect((items[0] as any).open).toBe(true);
    expect(versions.textContent).toContain("Versión publicada vigente");
    expect(q("strata-button[label='Restaurar como borrador']", el)).toBeNull();

    await setProfile(el, "editor");
    const restoreButtons = qa("strata-button", el).filter(
      (b) => (b as any).label === "Restaurar como borrador",
    );
    expect(restoreButtons).toHaveLength(d.versions.length - 1);
  });

  it("drives the action bar from allowed_actions per profile", async () => {
    const el = await render();
    const labels = () =>
      qa("strata-button", el)
        .map((b) => (b as any).label)
        .filter((l): l is string => Boolean(l));

    expect(labels()).toEqual(
      expect.arrayContaining([
        "Historial",
        "Conversar sobre esto",
        "Reportar problema",
      ]),
    );
    expect(labels()).not.toContain("Editar");
    expect(labels()).not.toContain("Compartir");
    expect(labels()).not.toContain("Retirar de consulta");
    expect(labels()).not.toContain("Archivar");
    expect(labels()).not.toContain("Eliminar");

    // Actions are grouped: utility vs. primary.
    const utility = q(".actions-utility", el)!;
    const primary = q(".actions-primary", el)!;
    expect(utility.textContent).toContain("Historial");
    expect(primary.textContent).toContain("Conversar sobre esto");

    await setProfile(el, "editor");
    expect(labels()).toEqual(
      expect.arrayContaining(["Editar", "Compartir", "Historial"]),
    );
    expect(labels()).not.toContain("Retirar de consulta");

    await setProfile(el, "responsable");
    expect(labels()).toContain("Retirar de consulta");
    expect(labels()).not.toContain("Archivar");
    expect(labels()).not.toContain("Eliminar");
  });

  it("gives every visible action observable behavior", async () => {
    const el = await render();
    const btn = qa("strata-button", el).find(
      (b) => (b as any).label === "Reportar problema",
    )!;
    btn.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await tick();
    await tick();
    const modal = q<any>("strata-modal", el);
    expect(modal?.open).toBe(true);
    expect(modal?.title).toBe("Reportar problema");
  });

  it("opens the converse context modal marked as simulated", async () => {
    const el = await render();
    const btn = qa("strata-button", el).find(
      (b) => (b as any).label === "Conversar sobre esto",
    )!;
    btn.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await tick();
    await tick();
    const modals = qa<any>("strata-modal", el);
    const converse = modals.find(
      (m) => m.title === "Conversar sobre este artículo",
    );
    expect(converse?.open).toBe(true);
    expect(converse?.textContent ?? "").toContain("simulada");
    expect(converse?.textContent ?? "").toContain("heredan");
  });
});
