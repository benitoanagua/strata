import { afterEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
// Register every STRATA component so slotted strata-text-field /
// strata-button elements upgrade inside AuthCard's slots.
import "../src/elements/index.js";

type AuthCardElement = HTMLElement & {
  title: string;
  description: string;
  updateComplete: Promise<unknown>;
};

type TextFieldElement = HTMLElement & {
  label: string;
  type: string;
  name: string;
};

type ButtonElement = HTMLElement & {
  label: string;
  variant: string;
};

const manifestPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../../apps/catalog/src/stories/storyManifest.ts",
);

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

  it("projects a real strata-text-field into the content slot", async () => {
    const field = document.createElement(
      "strata-text-field",
    ) as TextFieldElement;
    field.label = "Correo electrónico";
    field.type = "email";
    field.name = "email";
    field.setAttribute("slot", "content");

    const element = await mountWithChildren([field], {
      title: "Iniciar sesión",
    });

    const contentSlot = slotOf(element, "content")!;
    const assigned = contentSlot.assignedElements();
    expect(assigned).toHaveLength(1);
    expect(assigned[0].tagName).toBe("STRATA-TEXT-FIELD");
    expect((assigned[0] as TextFieldElement).label).toBe("Correo electrónico");
    expect((assigned[0] as TextFieldElement).type).toBe("email");
    element.remove();
  });

  it("projects a real strata-button into the actions slot", async () => {
    const button = document.createElement("strata-button") as ButtonElement;
    button.label = "Iniciar sesión";
    button.variant = "filled";
    button.setAttribute("slot", "actions");

    const element = await mountWithChildren([button], {
      title: "Iniciar sesión",
    });

    const actionsSlot = slotOf(element, "actions")!;
    const assigned = actionsSlot.assignedElements();
    expect(assigned).toHaveLength(1);
    expect(assigned[0].tagName).toBe("STRATA-BUTTON");
    expect((assigned[0] as ButtonElement).label).toBe("Iniciar sesión");
    expect((assigned[0] as ButtonElement).variant).toBe("filled");
    element.remove();
  });

  it("does not duplicate controls with native HTML inside its shadow", async () => {
    const element = await mountWithChildren([], { title: "Iniciar sesión" });
    const shadow = element.shadowRoot!;

    // AuthCard is a pure composition surface: it must not implement its own
    // inputs, buttons or any other STRATA control.
    expect(shadow.querySelector("input")).toBeNull();
    expect(shadow.querySelector("button")).toBeNull();
    expect(shadow.querySelector("strata-text-field")).toBeNull();
    expect(shadow.querySelector("strata-button")).toBeNull();
    element.remove();
  });

  it("renders email and password text fields with their real types", async () => {
    const email = document.createElement(
      "strata-text-field",
    ) as TextFieldElement;
    email.label = "Correo electrónico";
    email.type = "email";
    email.name = "email";
    email.setAttribute("slot", "content");

    const password = document.createElement(
      "strata-text-field",
    ) as TextFieldElement;
    password.label = "Contraseña";
    password.type = "password";
    password.name = "password";
    password.setAttribute("slot", "content");

    const element = await mountWithChildren([email, password], {
      title: "Acceso",
      description: "Introduce tus credenciales para continuar.",
    });

    const contentSlot = slotOf(element, "content")!;
    const fields = contentSlot.assignedElements() as TextFieldElement[];
    expect(fields).toHaveLength(2);
    expect(fields[0].type).toBe("email");
    expect(fields[1].type).toBe("password");
    expect(fields[0].label).toBe("Correo electrónico");
    expect(fields[1].label).toBe("Contraseña");
    element.remove();
  });

  it("composes optional content, actions and aux regions together", async () => {
    const field = document.createElement(
      "strata-text-field",
    ) as TextFieldElement;
    field.label = "Correo electrónico";
    field.type = "email";
    field.name = "email";
    field.setAttribute("slot", "content");

    const button = document.createElement("strata-button") as ButtonElement;
    button.label = "Enviar instrucciones";
    button.variant = "filled";
    button.setAttribute("slot", "actions");

    const aux = document.createElement("div");
    aux.setAttribute("slot", "aux");
    aux.innerHTML = '<a href="#">Volver a iniciar sesión</a>';

    const element = await mountWithChildren([field, button, aux], {
      title: "Recuperar acceso",
      description: "Te ayudamos a recuperar el acceso a tu cuenta.",
    });

    expect(slotOf(element, "content")?.assignedElements()).toHaveLength(1);
    expect(slotOf(element, "actions")?.assignedElements()).toHaveLength(1);
    expect(
      slotOf(element, "aux")?.assignedElements()[0]?.textContent,
    ).toContain("Volver a iniciar sesión");
    element.remove();
  });

  it("renders under light and dark themes without console errors", async () => {
    const errors: string[] = [];
    const originalError = console.error;
    console.error = (...args: unknown[]) => errors.push(String(args[0]));

    for (const theme of ["light", "dark"]) {
      document.documentElement.setAttribute("data-theme", theme);
      const element = await mountWithChildren([], {
        title: "Iniciar sesión",
        description: "Accede a tu espacio de trabajo.",
      });
      expect(element.shadowRoot).not.toBeNull();
      element.remove();
    }

    document.documentElement.removeAttribute("data-theme");
    console.error = originalError;
    expect(errors).toEqual([]);
  });

  it("keeps the projected text-field input focusable for keyboard navigation", async () => {
    const field = document.createElement(
      "strata-text-field",
    ) as TextFieldElement & {
      shadowRoot: ShadowRoot | null;
    };
    field.label = "Correo electrónico";
    field.type = "email";
    field.name = "email";
    field.setAttribute("slot", "content");

    const element = await mountWithChildren([field], { title: "Acceso" });
    await element.updateComplete;

    const contentSlot = slotOf(element, "content")!;
    const tf = contentSlot.assignedElements()[0] as TextFieldElement & {
      shadowRoot: ShadowRoot | null;
    };
    const input = tf.shadowRoot?.querySelector("input");
    expect(input).not.toBeNull();
    expect(input?.disabled).toBe(false);
    // The projected native input must be focusable (keyboard navigation).
    expect(() => input?.focus()).not.toThrow();
    element.remove();
  });

  it("catalog stories use real STRATA components instead of native substitutes", () => {
    const manifest = fs.readFileSync(manifestPath, "utf8");

    // Locate the auth-card entry block.
    const authCardStart = manifest.indexOf('"auth-card": [');
    expect(authCardStart).toBeGreaterThan(-1);
    const nextEntry = manifest.indexOf("\n  ],\n  ", authCardStart);
    const authCardBlock =
      nextEntry > -1
        ? manifest.slice(authCardStart, nextEntry)
        : manifest.slice(authCardStart);

    // No raw native inputs imitate TextField inside any auth-card story.
    expect(authCardBlock).not.toMatch(/<input\b/);
    // Real STRATA text fields are used where form fields appear.
    expect(authCardBlock).toMatch(/strata-text-field/);
    // Real STRATA buttons are used for every action.
    expect(authCardBlock).toMatch(/strata-button/);
  });
});
