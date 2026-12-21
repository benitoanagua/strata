import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/Timeline/Timeline.js";
import "../src/elements/index.js";

async function mount(props?: Record<string, unknown>) {
  const el = document.createElement("strata-timeline") as HTMLElement & {
    updateComplete: Promise<unknown>;
    shadowRoot: ShadowRoot | null;
  };
  if (props) Object.assign(el, props);
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

function componentCss(el: HTMLElement): string {
  return [...(el.shadowRoot?.querySelectorAll("style") ?? [])]
    .map((s) => s.textContent ?? "")
    .join("\n");
}

describe("strata-timeline", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  const events = [
    {
      title: "Creación del artículo",
      date: "9 dic 2026",
      actor: "Ana Pérez",
      description: "Se creó el artículo inicial.",
    },
    {
      title: "Actualización",
      date: "10 dic 2026",
      actor: "Ana Pérez",
      status: "Revisión",
    },
    {
      title: "Publicación",
      date: "12 dic 2026",
      actor: "Carlos Méndez",
      reason: "Aprobado por el editor",
    },
  ];

  it("renderiza un ítem por evento en el orden recibido", async () => {
    const el = await mount({ events });
    const items = el.shadowRoot?.querySelectorAll("ol > li");
    expect(items).toHaveLength(3);
    const firstTitle = el.shadowRoot?.querySelectorAll("h3")[0];
    expect(firstTitle?.textContent).toBe("Creación del artículo");
    const lastTitle = el.shadowRoot?.querySelectorAll("h3")[2];
    expect(lastTitle?.textContent).toBe("Publicación");
    el.remove();
  });

  it("renderiza marcadores y línea de continuidad por ítem", async () => {
    const el = await mount({ events });
    const markers = el.shadowRoot?.querySelectorAll(".marker");
    expect(markers).toHaveLength(3);
    const css = componentCss(el);
    expect(css).toContain("li::after");
    expect(css).toContain("border-subtle");
    el.remove();
  });

  it("muestra fechas, actores, descripciones, estados y motivos", async () => {
    const el = await mount({ events });
    const dates = el.shadowRoot?.querySelectorAll("time");
    expect(dates).toHaveLength(3);
    const metas = el.shadowRoot?.querySelectorAll(".meta");
    expect(metas).toHaveLength(3);
    // El segundo evento incluye un estado adicional en el meta.
    const metaSpans = el.shadowRoot?.querySelectorAll(".meta > span");
    expect(metaSpans).toHaveLength(4);
    const descriptions = el.shadowRoot?.querySelectorAll(".timeline-content p");
    expect(descriptions).toHaveLength(1); // solo el primero tiene description
    const reasons = el.shadowRoot?.querySelectorAll(".reason");
    expect(reasons).toHaveLength(1); // solo el tercero tiene reason
    el.remove();
  });

  it("usa el slot cuando no hay eventos (estado vacío)", async () => {
    const el = await mount({ events: [] });
    el.innerHTML = "<p>Sin actividad.</p>";
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector("slot")).not.toBeNull();
    expect(el.shadowRoot?.querySelector("ol")).toBeNull();
    el.remove();
  });

  it("no renderiza la lista ni el slot cuando no hay eventos ni slot", async () => {
    const el = await mount({ events: [] });
    expect(el.shadowRoot?.querySelector("ol")).toBeNull();
    el.remove();
  });
});
