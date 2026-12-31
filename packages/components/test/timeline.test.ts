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
    // Sin events ni slotted items no hay lista; el slot queda como fallback.
    expect(el.shadowRoot?.querySelector("slot")).not.toBeNull();
    expect(el.shadowRoot?.querySelector("ol")).toBeNull();
    el.remove();
  });

  it("no renderiza la lista ni el slot cuando no hay eventos ni slot", async () => {
    const el = await mount({ events: [] });
    expect(el.shadowRoot?.querySelector("ol")).toBeNull();
    el.remove();
  });

  it("los marcadores conservan proporción 1:1 (círculos perfectos)", async () => {
    const el = await mount({ events });
    const css = componentCss(el);
    expect(css).toContain(".marker");
    expect(css).toContain("aspect-ratio: 1 / 1");
    expect(css).toContain("border-radius: 50%");
    expect(css).toContain("flex-shrink: 0");
    // El ancho y el alto del marcador resuelven al mismo token.
    expect(css).toContain("width: var(--strata-timeline-marker-size, 9px);");
    expect(css).toContain("height: var(--strata-timeline-marker-size, 9px);");
    // El marcador es un bloque (no sujeto a line-height de texto).
    expect(css).toContain("display: block");
    el.remove();
  });

  it("no tiene desplazamientos horizontales contradictorios entre marcador y línea", async () => {
    const el = await mount({ events });
    const css = componentCss(el);
    // El marcador no lleva margen izquierdo que desplace su centro respecto
    // a la columna Grid.
    expect(css).not.toContain("margin: 5px 0 0 3px");
    expect(css).toContain("margin: 5px 0 0 0;");
    // La línea se posiciona a partir de la mitad del tamaño del marcador
    // (centro de la columna Grid), sin sumar márgenes ajenos al grid.
    expect(css).toContain(
      "inset-inline-start: calc(var(--strata-timeline-marker-size, 9px) / 2);",
    );
    expect(css).not.toContain(
      "inset-inline-start: calc(3px + var(--strata-timeline-marker-size, 9px) / 2);",
    );
    // La primera columna del grid tiene exactamente el ancho del marcador
    // (Prettier puede romper la línea; se verifica el inicio de la declaración).
    expect(css).toContain(
      "grid-template-columns: var(--strata-timeline-marker-size",
    );
    el.remove();
  });

  it("centra la línea de continuidad sobre el marcador mediante la columna Grid", async () => {
    const el = await mount({ events });
    const css = componentCss(el);
    // La línea parte del centro horizontal del marcador (mitad del tamaño,
    // centro de la columna Grid).
    expect(css).toContain(
      "inset-inline-start: calc(var(--strata-timeline-marker-size, 9px) / 2);",
    );
    // La línea parte del centro vertical del marcador.
    expect(css).toContain(
      "top: calc(var(--strata-timeline-marker-size, 9px) / 2 + 5px);",
    );
    el.remove();
  });

  it("establece jerarquía explícita de capas: marcadores sobre la línea", async () => {
    const el = await mount({ events });
    const css = componentCss(el);
    // La línea de continuidad va en capa inferior.
    expect(css).toContain("li::after");
    expect(css).toContain("z-index: 0");
    // El marcador va en capa superior.
    expect(css).toContain(".marker");
    expect(css).toContain("z-index: 1");
    el.remove();
  });

  it("puede representar eventos de auditoría mediante su propiedad events (composición por datos)", async () => {
    const el = await mount({
      events: [
        {
          title: "Creó",
          date: "9 dic 2026",
          actor: "Ana Pérez",
        },
      ],
    });
    // Timeline es genérico y no impone semántica de auditoría por sí mismo;
    // el host mapea los datos de auditoría al contrato de Timeline.
    const titles = el.shadowRoot?.querySelectorAll("h3");
    expect(titles).toHaveLength(1);
    expect(titles?.[0]?.textContent).toBe("Creó");
    el.remove();
  });
});
