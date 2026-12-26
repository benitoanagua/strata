import { describe, expect, it } from "vitest";
import "../src/elements/index.ts";

describe("Content annotation components", () => {
  it("registers Annotation, UploadQueue and RelationshipGraph", () => {
    for (const tag of [
      "strata-annotation",
      "strata-upload-queue",
      "strata-relationship-graph",
    ]) {
      expect(customElements.get(tag)).toBeTruthy();
    }
  });

  it("renders annotation content as text and filters unsafe anchor URLs", async () => {
    const el = document.createElement("strata-annotation") as any;
    el.label = "Nota";
    el.href = "javascript:alert(1)";
    el.innerHTML = "&lt;script&gt;no&lt;/script&gt;";
    document.body.append(el);
    await el.updateComplete;
    expect(el.shadowRoot.querySelector("a")).toBeNull();
    expect(el.textContent).toContain("<script>no</script>");
    el.remove();
  });

  it("maps each annotation status to its semantic badge tone", async () => {
    const cases: Array<[string, string, string]> = [
      ["pending", "warning", "Pending"],
      ["in-review", "info", "In review"],
      ["resolved", "success", "Resolved"],
      ["rejected", "error", "Rejected"],
      ["dismissed", "neutral", "Dismissed"],
    ];
    for (const [status, tone, label] of cases) {
      const el = document.createElement("strata-annotation") as any;
      el.status = status;
      document.body.append(el);
      await el.updateComplete;
      await customElements.whenDefined("strata-badge");
      const badge = el.shadowRoot.querySelector("strata-badge") as any;
      expect(badge, status).toBeTruthy();
      expect(badge.tone).toBe(tone);
      expect(badge.label).toBe(label);
      el.remove();
    }
  });

  it("hides the status badge for empty or unknown statuses", async () => {
    for (const status of ["", "archived"]) {
      const el = document.createElement("strata-annotation") as any;
      el.status = status;
      document.body.append(el);
      await el.updateComplete;
      expect(el.shadowRoot.querySelector("strata-badge")).toBeNull();
      el.remove();
    }
  });

  it("localizes the status badge label", async () => {
    const el = document.createElement("strata-annotation") as any;
    el.setAttribute("lang", "es");
    el.status = "in-review";
    document.body.append(el);
    await el.updateComplete;
    await customElements.whenDefined("strata-badge");
    expect((el.shadowRoot.querySelector("strata-badge") as any).label).toBe(
      "En revisión",
    );
    el.remove();
  });

  it("renders host-provided upload states and clamps progress", async () => {
    const el = document.createElement("strata-upload-queue") as any;
    el.setAttribute("lang", "es");
    el.items = [
      { id: "f1", name: "fuente.pdf", status: "uploading", progress: 150 },
      {
        id: "f2",
        name: "privado.png",
        status: "quarantined",
        message: "Pendiente de análisis",
      },
    ];
    document.body.append(el);
    await el.updateComplete;
    const progress = el.shadowRoot.querySelector("progress");
    expect(progress?.value).toBe(100);
    expect(el.shadowRoot.textContent).toContain("En cuarentena");
    expect(el.shadowRoot.textContent).toContain("Pendiente de análisis");
    expect(el.shadowRoot.querySelector("button")).toBeNull();
    el.remove();
  });

  it("shows only relationships incident to the current authorized node", async () => {
    const el = document.createElement("strata-relationship-graph") as any;
    el.currentId = "article-1";
    el.nodes = [
      { id: "article-1", label: "Artículo" },
      { id: "source-1", label: "Fuente", href: "/fuentes/1" },
      { id: "private-1", label: "Privado" },
    ];
    el.relationships = [
      { id: "r1", from: "article-1", to: "source-1", label: "Citado por" },
      { id: "r2", from: "private-1", to: "source-1", label: "Relación ajena" },
      { id: "r3", from: "article-1", to: "missing", label: "No autorizado" },
    ];
    document.body.append(el);
    await el.updateComplete;
    expect(el.shadowRoot.textContent).toContain("Fuente");
    expect(el.shadowRoot.textContent).toContain("Citado por");
    expect(el.shadowRoot.textContent).not.toContain("Privado");
    expect(el.shadowRoot.textContent).not.toContain("Relación ajena");
    expect(el.shadowRoot.querySelector('a[href="/fuentes/1"]')).toBeTruthy();
    el.remove();
  });

  it("does not render unsafe relationship links", async () => {
    const el = document.createElement("strata-relationship-graph") as any;
    el.currentId = "a";
    el.nodes = [
      { id: "a", label: "A" },
      { id: "b", label: "B", href: "javascript:alert(1)" },
    ];
    el.relationships = [{ id: "r", from: "a", to: "b", label: "Related" }];
    document.body.append(el);
    await el.updateComplete;
    expect(el.shadowRoot.querySelector("a")).toBeNull();
    expect(el.shadowRoot.textContent).toContain("B");
    el.remove();
  });
});
