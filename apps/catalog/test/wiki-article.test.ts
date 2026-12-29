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
  it("renders the governed header: breadcrumb, badges, version and audience", async () => {
    const el = await render();
    const header = q<any>("strata-page-header", el);
    expect(header).not.toBeNull();
    expect(header.heading).toBe(d.article.title);

    const breadcrumb = q<any>("strata-breadcrumb", el);
    expect(breadcrumb).not.toBeNull();
    expect(breadcrumb.items).toContain(d.article.category);
    expect(breadcrumb.items).toContain(d.article.title);

    const badges = qa("strata-badge", el);
    const editorialBadge = badges.find((b) => (b as any).label === "Publicado");
    expect((editorialBadge as any)?.tone).toBe("success");

    const meta = q<any>("strata-meta", el);
    expect(meta.items).toContain("Versión 3 publicada");
    expect(meta.items).toContain("Audiencia:");
    expect(meta.items).toContain(d.article.author);
    expect(meta.items).toContain("Última revisión");
  });

  it("shows the overdue-review banner and the synthetic-data notice", async () => {
    const el = await render();
    const alerts = qa<any>("strata-alert", el);
    expect(alerts.some((a) => (a as any).tone === "info")).toBe(true);
    expect(alerts.some((a) => (a as any).tone === "warning")).toBe(true);
    expect(
      alerts.some((a) => a.message?.includes("Pendiente de revisión")),
    ).toBe(true);
  });

  it("separates editorial state from source validation states", async () => {
    const el = await render();
    const body = q("#wiki-article-body", el)!;
    // Inside the reading body there is no editorial badge on sources.
    const sourceBadges = qa("strata-badge", el).filter((b) =>
      ["Provisional", "Confirmado", "Oficial"].includes((b as any).label ?? ""),
    );
    expect(sourceBadges.length).toBeGreaterThanOrEqual(4);
    expect(body.textContent).not.toContain("Publicado");
  });

  it("renders the technical applicability as a description list", async () => {
    const el = await render();
    const section = q(".wiki-applicability", el)!;
    expect(section).not.toBeNull();
    const dl = q("dl", section)!;
    const text = dl.textContent ?? "";
    expect(text).toContain("Oracle E-Business Suite");
    expect(text).toContain("PROD");
    expect(text).toContain("R12.2");
    expect(text).toContain("Inventory (INV)");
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

    // Rails, versions and actions live outside the measured body.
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
    ]);
    expect(qa("h3", body).length).toBeGreaterThan(0);
    expect(body.querySelector("h1")).toBeNull();
    // The page header emits the single h1 inside its shadow root.
    const header = q<any>("strata-page-header", el);
    expect(header?.shadowRoot?.querySelectorAll("h1")).toHaveLength(1);
  });

  it("pins the TOC with strata-sticky disengaging below the reading width", async () => {
    const el = await render();
    const pin = q<any>(".wiki-toc-pin", el);
    expect(pin).not.toBeNull();
    expect(pin.tagName.toLowerCase()).toBe("strata-sticky");
    expect(pin.getAttribute("slot")).toBe("aside-start");
    expect(Number(pin.minWidth)).toBeGreaterThanOrEqual(768);
  });

  it("has rich body blocks: lists, table, code and citations", async () => {
    const el = await render();
    const body = q("#wiki-article-body", el)!;
    expect(qa("ul", body).length).toBeGreaterThanOrEqual(2);
    expect(qa("ol", body).length).toBe(1);
    expect(body.querySelector("table thead th")).not.toBeNull();
    const code = q<any>("strata-code-block", body);
    expect(code).not.toBeNull();
    expect(code.language).toBe("sql");
    expect(code.code).toContain("mtl_transactions");
    const cites = qa("strata-cite", body);
    expect(cites.length).toBeGreaterThanOrEqual(5);
    expect(q<any>("strata-references", body)).not.toBeNull();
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
    // No title, identifier or metadata of the protected source leaks.
    expect(rail.textContent).not.toContain(hidden.title);
    expect(rail.textContent).not.toContain(hidden.reference);
  });

  it("lists sources with their own validation dimension and relations", async () => {
    const el = await render();
    const rail = q(".wiki-rail", el)!;
    const entries = qa("strata-entry", rail);
    const kinds = entries.map((e) => (e as any).category);
    expect(kinds).toEqual(
      expect.arrayContaining([
        "Activo",
        "Evidencia",
        "Caso",
        "Conversación",
        "Artículo",
      ]),
    );
    expect(rail.textContent).toContain("no conceden acceso");
  });

  it("shows version history with restore gated by capabilities", async () => {
    const el = await render();
    const versions = q("#wiki-versions", el)!;
    expect(versions).not.toBeNull();
    const items = qa("strata-accordion-item", versions);
    expect(items).toHaveLength(d.versions.length);
    // Lector profile: no restore action.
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

    // Lector: read + history + converse + report only.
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
    // Archivar/Eliminar are never offered on a published article.
    expect(labels()).not.toContain("Archivar");
    expect(labels()).not.toContain("Eliminar");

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
    const editBtn = qa("strata-button", el).find(
      (b) => (b as any).label === "Reportar problema",
    )!;
    editBtn.dispatchEvent(new MouseEvent("click", { bubbles: true }));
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
