import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/AuditTimeline/AuditTimeline.js";
import "../src/elements/AuditEvent/AuditEvent.js";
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

  it("muestra marcadores de continuidad cromáticos por tipo de acción", async () => {
    const el = await mount({ events });
    const markers = el.shadowRoot?.querySelectorAll(".marker");
    expect(markers).toHaveLength(3);
    const createMarker = markers?.[0];
    expect(createMarker?.classList.contains("marker--create")).toBe(true);
    const deleteMarker = markers?.[2];
    expect(deleteMarker?.classList.contains("marker--delete")).toBe(true);
    el.remove();
  });

  it("usa el slot cuando no hay eventos", async () => {
    const el = await mount({});
    el.innerHTML = "<p>Sin actividad.</p>";
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector("slot")).not.toBeNull();
    el.remove();
  });

  it("no renderiza la lista cuando el arreglo de eventos está vacío", async () => {
    const el = await mount({ events: [] });
    expect(el.shadowRoot?.querySelector("ol")).toBeNull();
    el.remove();
  });
});
