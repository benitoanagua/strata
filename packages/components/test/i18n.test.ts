import { afterEach, describe, expect, it } from "vitest";
import {
  registerStrataI18n,
  strataLangFor,
  strataT,
} from "@strata-design-system/core";
import "../src/elements/index.js";
import "../src/extras/theme-toggle.js";

afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.removeAttribute("lang");
});

type Mounted = HTMLElement & { updateComplete: Promise<boolean> };

async function mount(markup: string) {
  document.body.innerHTML = markup;
  const el = document.body.firstElementChild as Mounted;
  await el.updateComplete;
  return el;
}

describe("strata i18n dictionary", () => {
  it("resolves en by default and es under lang=es", () => {
    expect(strataT("common.close", "en")).toBe("Close");
    expect(strataT("common.close", "es")).toBe("Cerrar");
    expect(strataT("common.close", "es-MX")).toBe("Cerrar");
    expect(strataT("common.close", "fr")).toBe("Close");
    expect(strataT("missing.key", "es")).toBe("missing.key");
  });

  it("interpolates variables", () => {
    expect(strataT("media.goToSlide", "en", { index: 3 })).toBe(
      "Go to slide 3",
    );
    expect(strataT("media.goToSlide", "es", { index: 3 })).toBe(
      "Ir a la diapositiva 3",
    );
  });

  it("registerStrataI18n extends a language without touching others", () => {
    registerStrataI18n("es", { "common.close": "Cerrar ya" });
    expect(strataT("common.close", "es")).toBe("Cerrar ya");
    expect(strataT("common.close", "en")).toBe("Close");
    registerStrataI18n("es", { "common.close": "Cerrar" });
  });

  it("strataLangFor prefers the nearest lang attribute", () => {
    document.documentElement.setAttribute("lang", "en");
    const wrap = document.createElement("div");
    wrap.setAttribute("lang", "es");
    const el = document.createElement("span");
    wrap.appendChild(el);
    document.body.appendChild(wrap);
    expect(strataLangFor(el)).toBe("es");
    expect(strataLangFor(document.createElement("i"))).toBe("en");
  });
});

describe("component i18n", () => {
  it("strata-breadcrumb aria-label follows lang", async () => {
    document.documentElement.setAttribute("lang", "es");
    const el = (await mount(
      `<strata-breadcrumb items="Inicio|/wiki"></strata-breadcrumb>`,
    )) as Mounted;
    expect(
      el.shadowRoot?.querySelector("nav")?.getAttribute("aria-label"),
    ).toBe("Ruta de navegación");
  });

  it("host attributes always win over the dictionary", async () => {
    document.documentElement.setAttribute("lang", "es");
    const el = (await mount(
      `<strata-breadcrumb label="Miguitas" items="Inicio"></strata-breadcrumb>`,
    )) as Mounted;
    expect(
      el.shadowRoot?.querySelector("nav")?.getAttribute("aria-label"),
    ).toBe("Miguitas");
  });

  it("strata-theme-toggle announces in Spanish", async () => {
    document.documentElement.setAttribute("lang", "es");
    const el = (await mount(
      `<strata-theme-toggle></strata-theme-toggle>`,
    )) as Mounted;
    const btn = el.shadowRoot?.querySelector("button");
    expect(btn?.getAttribute("aria-label")).toMatch(/modo (oscuro|claro)/);
  });

  it("validation messages are localized", async () => {
    document.documentElement.setAttribute("lang", "es");
    const el = (await mount(
      `<strata-text-field label="Correo" type="email" required value="no-es-mail"></strata-text-field>`,
    )) as Mounted & {
      reportValidity(): boolean;
      validationMessage: string;
    };
    el.reportValidity();
    await el.updateComplete;
    expect(el.validationMessage).toContain("dirección de correo");
    expect(el.shadowRoot?.textContent).toContain("dirección de correo");
  });
});
