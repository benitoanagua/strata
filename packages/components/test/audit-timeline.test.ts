import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/AuditTimeline/AuditTimeline.js";
import "../src/elements/AuditEvent/AuditEvent.js";
import "../src/elements/Timeline/Timeline.js";
import "../src/elements/index.js";

async function mount(props?: Record<string, unknown>) {
  const el = document.createElement("strata-audit-timeline") as HTMLElement & {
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

describe("strata-audit-timeline", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  const events = [
    {
      actor: "Ana Pérez",
      action: "Creó",
      target: "Artículo 42",
      date: "9 dic 2026",
      type: "create" as const,
    },
    {
      actor: "Ana Pérez",
      action: "Actualizó",
      target: "Artículo 42",
      date: "10 dic 2026",
      type: "update" as const,
    },
    {
      actor: "Carlos Méndez",
      action: "Eliminó",
      target: "Borrador viejo",
      date: "11 dic 2026",
      type: "delete" as const,
    },
  ];

  it("renderiza un strata-audit-event por cada evento del historial", async () => {
    const el = await mount({ events });
    const items = el.shadowRoot?.querySelectorAll("strata-audit-event");
    expect(items).toHaveLength(3);
    el.remove();
  });

  it("compone la estructura de timeline (ol > li > marker) con AuditEvent como ítem", async () => {
    const el = await mount({ events });
    const ol = el.shadowRoot?.querySelector("ol");
    expect(ol).not.toBeNull();
    const items = el.shadowRoot?.querySelectorAll("ol > li");
    expect(items).toHaveLength(3);
    const markers = el.shadowRoot?.querySelectorAll(".marker");
    expect(markers).toHaveLength(3);
    // Cada ítem de timeline contiene un AuditEvent.
    items!.forEach((item) => {
      expect(item.querySelector("strata-audit-event")).not.toBeNull();
    });
    el.remove();
  });

  it("propaga actor, acción, tipo y variante a cada registro", async () => {
    const el = await mount({ events });
    const items = el.shadowRoot?.querySelectorAll("strata-audit-event");
    const first = items?.[0];
    expect(first?.getAttribute("actor")).toBe("Ana Pérez");
    expect(first?.getAttribute("action")).toBe("Creó");
    expect(first?.getAttribute("type")).toBe("create");
    const last = items?.[2];
    expect(last?.getAttribute("type")).toBe("delete");
    el.remove();
  });

  it("usa marcadores de continuidad cromáticos por tipo de acción", async () => {
    const el = await mount({ events });
    const markers = el.shadowRoot?.querySelectorAll(".marker");
    expect(markers).toHaveLength(3);
    const createMarker = markers?.[0];
    expect(createMarker?.classList.contains("marker--create")).toBe(true);
    const deleteMarker = markers?.[2];
    expect(deleteMarker?.classList.contains("marker--delete")).toBe(true);
    el.remove();
  });

  it("conserva el orden cronológico recibido del host", async () => {
    const el = await mount({ events });
    const actions = Array.from(
      el.shadowRoot?.querySelectorAll("strata-audit-event") ?? [],
    ).map((e) => e.getAttribute("action"));
    expect(actions).toEqual(["Creó", "Actualizó", "Eliminó"]);
    el.remove();
  });

  it("renderiza eventos con datos incompletos (sin target, sin date)", async () => {
    const el = await mount({
      events: [
        { actor: "A", action: "B", type: "info" as const },
        {
          actor: "C",
          action: "D",
          target: "T",
          date: "1 dic",
          type: "create" as const,
        },
      ],
    });
    const items = el.shadowRoot?.querySelectorAll("strata-audit-event");
    expect(items).toHaveLength(2);
    el.remove();
  });

  it("maneja un historial extenso sin romper la estructura", async () => {
    const many = Array.from({ length: 50 }, (_, i) => ({
      actor: `Usuario ${i}`,
      action: "Actualizó",
      target: `Artículo ${i}`,
      date: `1${i} dic 2026`,
      type: "update" as const,
    }));
    const el = await mount({ events: many });
    const items = el.shadowRoot?.querySelectorAll("strata-audit-event");
    expect(items).toHaveLength(50);
    const markers = el.shadowRoot?.querySelectorAll(".marker");
    expect(markers).toHaveLength(50);
    el.remove();
  });

  it("usa el slot cuando no hay eventos (estado vacío)", async () => {
    const el = await mount({ events: [] });
    el.innerHTML = "<p>Sin actividad de auditoría.</p>";
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector("slot")).not.toBeNull();
    expect(el.shadowRoot?.querySelector("ol")).toBeNull();
    el.remove();
  });

  it("no renderiza la lista cuando el arreglo de eventos está vacío", async () => {
    const el = await mount({ events: [] });
    expect(el.shadowRoot?.querySelector("ol")).toBeNull();
    el.remove();
  });

  it("no duplica estilos de Timeline: reusa la estructura de lista compartida", async () => {
    const el = await mount({ events });
    const css = componentCss(el);
    // La estructura de lista (ol, li, línea de continuidad) proviene de los
    // estilos compartidos de timeline, no de una hoja propia duplicada.
    expect(css).toContain("grid-template-columns: 16px minmax(0, 1fr)");
    expect(css).toContain("li::after");
    // Los marcadores cromáticos son propios de AuditTimeline.
    expect(css).toContain("status-success");
    expect(css).toContain("status-error");
    el.remove();
  });
});
