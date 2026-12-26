import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/AuthCard/AuthCard.js";

type AuthCardElement = HTMLElement & {
  title: string;
  description: string;
  updateComplete: Promise<unknown>;
};

async function mount(
  props: Partial<Pick<AuthCardElement, "title" | "description">> = {},
): Promise<AuthCardElement> {
  const element = document.createElement(
    "strata-auth-card",
  ) as AuthCardElement;
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("strata-auth-card", () => {
  it("renders its title as the page-level heading", async () => {
    const element = await mount({ title: "Iniciar sesión" });

    const heading = element.shadowRoot?.querySelector("h1");
    expect(heading?.textContent?.trim()).toBe("Iniciar sesión");
    expect(
      heading?.classList.contains("strata-auth-card__title"),
    ).toBe(true);
  });

  it("renders an optional description only when provided", async () => {
    const element = await mount({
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
    expect(
      element.shadowRoot?.querySelector(".strata-auth-card__description"),
    ).toBeNull();
  });

  it("preserves consumer-owned actions in the default slot", async () => {
    const element = await mount({ title: "Sin acceso" });
    const action = document.createElement("a");
    action.href = "/account";
    action.textContent = "Volver a la cuenta";
    element.append(action);
    await element.updateComplete;

    const slot = element.shadowRoot?.querySelector("slot");
    expect(slot).toBeTruthy();
    expect(action.parentElement).toBe(element);
    expect(action.textContent).toBe("Volver a la cuenta");
  });

  it("does not take ownership of authentication behavior", async () => {
    const element = await mount({ title: "Sesión expirada" });
    const action = document.createElement("button");
    action.type = "submit";
    action.textContent = "Volver a iniciar sesión";
    element.append(action);
    await element.updateComplete;

    expect(
      element.shadowRoot?.querySelector("form, input, strata-form"),
    ).toBeNull();
    expect(action.type).toBe("submit");
  });
});
