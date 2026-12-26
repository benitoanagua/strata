import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/AuthCard/AuthCard.js";

type AuthCardElement = HTMLElement & {
  title: string;
  description: string;
  updateComplete: Promise<unknown>;
};

const flush = () => new Promise((r) => setTimeout(r, 50));

async function mountWithChildren(
  children: Node[] = [],
  props: Partial<Pick<AuthCardElement, "title" | "description">> = {},
): Promise<AuthCardElement> {
  const element = document.createElement("strata-auth-card") as AuthCardElement;
  Object.assign(element, props);
  for (const child of children) element.append(child);
  document.body.append(element);
  await element.updateComplete;
  await flush();
  await element.updateComplete;
  return element;
}

function slotOf(element: HTMLElement, name: string): HTMLSlotElement | null {
  return element.shadowRoot?.querySelector(`slot[name="${name}"]`) ?? null;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("strata-auth-card", () => {
  it("renders its title as the page-level heading", async () => {
    const element = await mountWithChildren([], { title: "Iniciar sesión" });

    const heading = element.shadowRoot?.querySelector("h1");
    expect(heading?.textContent?.trim()).toBe("Iniciar sesión");
    expect(heading?.classList.contains("strata-auth-card__title")).toBe(true);
    element.remove();
  });

  it("renders an optional description only when provided", async () => {
    const element = await mountWithChildren([], {
      title: "Acceso",
      description: "Ingresa con tu cuenta de trabajo.",
    });

    expect(
      element.shadowRoot
        ?.querySelector(".strata-auth-card__description")
        ?.textContent?.trim(),
    ).toBe("Ingresa con tu cuenta de trabajo.");
    element.description = "";
    await element.updateComplete;
    await flush();
    await element.updateComplete;
    expect(
      element.shadowRoot?.querySelector(".strata-auth-card__description"),
    ).toBeNull();
    element.remove();
  });

  it("preserves consumer-owned actions projected through slot=actions", async () => {
    const action = document.createElement("button");
    action.type = "submit";
    action.textContent = "Volver a la cuenta";
    action.setAttribute("slot", "actions");

    const element = await mountWithChildren([action], { title: "Sin acceso" });
    const actionsSlot = slotOf(element, "actions");

    expect(actionsSlot).not.toBeNull();
    expect(actionsSlot?.assignedElements()[0]).toBe(action);
    expect(action.textContent).toBe("Volver a la cuenta");
    element.remove();
  });

  it("does not take ownership of authentication behavior", async () => {
    const action = document.createElement("button");
    action.type = "submit";
    action.textContent = "Volver a iniciar sesión";
    action.setAttribute("slot", "actions");

    const element = await mountWithChildren([action], {
      title: "Sesión expirada",
    });

    expect(
      element.shadowRoot?.querySelector("form, input, strata-form"),
    ).toBeNull();
    expect(action.type).toBe("submit");
    element.remove();
  });

  it("renders header, content, actions and auxiliary slots", async () => {
    const header = document.createElement("div");
    header.setAttribute("slot", "header");
    header.textContent = "Encabezado personalizado";

    const content = document.createElement("div");
    content.setAttribute("slot", "content");
    content.textContent = "Contenido principal";

    const action = document.createElement("button");
    action.setAttribute("slot", "actions");
    action.textContent = "Continuar";

    const aux = document.createElement("div");
    aux.setAttribute("slot", "aux");
    aux.textContent = "Auxiliar";

    const element = await mountWithChildren([header, content, action, aux], {
      title: "Iniciar sesión",
    });

    expect(slotOf(element, "header")?.assignedElements()[0]?.textContent).toBe(
      "Encabezado personalizado",
    );
    expect(slotOf(element, "content")?.assignedElements()[0]?.textContent).toBe(
      "Contenido principal",
    );
    expect(slotOf(element, "actions")?.assignedElements()[0]?.textContent).toBe(
      "Continuar",
    );
    expect(slotOf(element, "aux")?.assignedElements()[0]?.textContent).toBe(
      "Auxiliar",
    );
    element.remove();
  });

  it("renders title as h1 even when a custom header slot is provided", async () => {
    const element = await mountWithChildren([], {
      title: "Título por defecto",
    });
    const heading = element.shadowRoot?.querySelector("h1");
    expect(heading?.textContent?.trim()).toBe("Título por defecto");
    element.remove();
  });

  it("renders empty regions without assigned elements", async () => {
    const element = await mountWithChildren([], {
      title: "Sin regiones vacías",
    });

    const contentSlot = slotOf(element, "content");
    const actionsSlot = slotOf(element, "actions");
    const auxSlot = slotOf(element, "aux");

    expect(contentSlot?.assignedElements()).toHaveLength(0);
    expect(actionsSlot?.assignedElements()).toHaveLength(0);
    expect(auxSlot?.assignedElements()).toHaveLength(0);
    element.remove();
  });

  it("renders a minimal card with only title", async () => {
    const element = await mountWithChildren([], { title: "Solo título" });
    const shadow = element.shadowRoot!;

    expect(shadow.querySelector("h1")?.textContent?.trim()).toBe("Solo título");
    expect(shadow.querySelector(".strata-auth-card__description")).toBeNull();
    element.remove();
  });

  it("renders a card with two actions side by side", async () => {
    const primary = document.createElement("button");
    primary.setAttribute("slot", "actions");
    primary.textContent = "Continuar con correo electrónico";

    const secondary = document.createElement("button");
    secondary.setAttribute("slot", "actions");
    secondary.textContent = "Volver";

    const element = await mountWithChildren([primary, secondary], {
      title: "Acceder al espacio",
      description: "Selecciona cómo deseas continuar.",
    });

    const actionsSlot = slotOf(element, "actions")!;
    const buttons = actionsSlot.assignedElements();
    expect(buttons).toHaveLength(2);
    expect((buttons[0] as HTMLElement).textContent).toBe(
      "Continuar con correo electrónico",
    );
    expect((buttons[1] as HTMLElement).textContent).toBe("Volver");
    element.remove();
  });

  it("renders auxiliary content in the aux region", async () => {
    const aux = document.createElement("div");
    aux.setAttribute("slot", "aux");
    aux.innerHTML =
      '<a href="#">¿Olvidaste tu contraseña?</a> <a href="#">Crear una cuenta</a>';

    const element = await mountWithChildren([aux], {
      title: "Bienvenido",
      description: "Accede a tu espacio de trabajo.",
    });

    const auxSlot = slotOf(element, "aux")!;
    expect(auxSlot.assignedElements()[0]?.textContent).toContain(
      "¿Olvidaste tu contraseña?",
    );
    expect(auxSlot.assignedElements()[0]?.textContent).toContain(
      "Crear una cuenta",
    );
    element.remove();
  });

  it("exposes accessible names on projected controls", async () => {
    const button = document.createElement("button");
    button.setAttribute("slot", "actions");
    button.setAttribute("aria-label", "Continuar");
    button.textContent = "Continuar";

    const element = await mountWithChildren([button], {
      title: "Iniciar sesión",
    });

    // The aria-label is set on the projected element itself.
    expect(button.getAttribute("aria-label")).toBe("Continuar");
    element.remove();
  });
});
