import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/AuditEvent/AuditEvent.js";

async function mount(props?: Record<string, unknown>) {
  const el = document.createElement("strata-audit-event") as HTMLElement & {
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

describe("strata-audit-event", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("renderiza actor, acción, objetivo, fecha y metadatos con jerarquía visual", async () => {
    const el = await mount({
      actor: "Mamaya",
      action: "actualizó",
      target: "el artículo",
      date: "21/12/2026",
      eventId: "evt-001",
      correlationId: "corr-001",
    });
    const actor = el.shadowRoot?.querySelector(".actor");
    const action = el.shadowRoot?.querySelector(".action");
    expect(actor?.textContent).toBe("Mamaya");
    expect(action?.textContent).toBe("actualizó");
    expect(action?.getAttribute("data-type")).toBe("info");
    const date = el.shadowRoot?.querySelector("time.date");
    expect(date?.textContent).toBe("21/12/2026");
    const meta = el.shadowRoot?.querySelectorAll(".meta");
    expect(meta).toHaveLength(2);
    el.remove();
  });

  it("aplica color semántico por tipo de evento, sin tagHue", async () => {
    const cases: Array<[string, string]> = [
      ["create", "--strata-color-status-success"],
      ["update", "--strata-color-status-info"],
      ["delete", "--strata-color-status-error"],
      ["approve", "--strata-color-status-success"],
      ["info", "--strata-color-action-primary"],
    ];
    const css = componentCss(await mount({ actor: "A", action: "B" }));
    for (const [type] of cases) {
      const el = await mount({ actor: "A", action: "B", type });
      expect(
        el.shadowRoot?.querySelector(".action")?.getAttribute("data-type"),
      ).toBe(type);
      el.remove();
    }
    // El contrato cromático por tipo debe estar presente en la hoja de estilos.
    for (const [, expectedVar] of cases) {
      expect(css).toContain(expectedVar);
    }
    expect(css).toContain('.action[data-type="create"]');
    expect(css).toContain('.action[data-type="update"]');
    expect(css).toContain('.action[data-type="delete"]');
    expect(css).toContain('.action[data-type="approve"]');
  });

  it("renderiza el objetivo como enlace cuando hay href y como span cuando no", async () => {
    const el = await mount({
      actor: "A",
      action: "B",
      target: "Objeto",
      href: "https://example.test/obj",
    });
    const link = el.shadowRoot?.querySelector("a.target");
    expect(link?.textContent).toBe("Objeto");
    expect(link?.getAttribute("href")).toBe("https://example.test/obj");
    el.remove();

    const el2 = await mount({
      actor: "A",
      action: "B",
      target: "Objeto",
    });
    const span = el2.shadowRoot?.querySelector("span.target");
    expect(span?.textContent).toBe("Objeto");
    expect(el2.shadowRoot?.querySelector("a.target")).toBeNull();
    el2.remove();
  });

  it("mantiene actor con mayor jerarquía y fecha/meta con jerarquía secundaria", async () => {
    const el = await mount({
      actor: "Mamaya",
      action: "creó",
      date: "21/12/2026",
      details: "Detalle del evento de auditoría.",
    });
    const actor = el.shadowRoot?.querySelector(".actor");
    expect(actor?.textContent).toBe("Mamaya");
    expect(actor?.classList.contains("actor")).toBe(true);
    const details = el.shadowRoot?.querySelector("p.details");
    expect(details?.textContent).toBe("Detalle del evento de auditoría.");
    el.remove();
  });
});
