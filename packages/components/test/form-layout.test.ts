import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { installFormInternalsPolyfill } from "./helpers/form-internals-polyfill.js";
import "../src/elements/index.js";

beforeAll(() => {
  installFormInternalsPolyfill();
});

afterEach(() => {
  document.body.innerHTML = "";
});

async function mountHtml<T extends HTMLElement = HTMLFormElement>(
  markup: string,
): Promise<T> {
  document.body.innerHTML = markup;
  const root = document.body.firstElementChild as T;
  const elements = [root, ...Array.from(root.querySelectorAll("*"))];
  await Promise.all(
    elements.map(
      (el) =>
        (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete,
    ),
  );
  await new Promise((r) => setTimeout(r, 0));
  return root;
}

describe("strata-fieldset", () => {
  it("renders a real fieldset/legend with hint and slot", async () => {
    await mountHtml(`
      <strata-fieldset legend="Procedencia" hint="Origen del artículo.">
        <strata-text-field name="src" label="Fuente"></strata-text-field>
      </strata-fieldset>
    `);
    const el = document.querySelector("strata-fieldset") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    const fieldset = el.shadowRoot?.querySelector("fieldset");
    const legend = el.shadowRoot?.querySelector("legend");
    expect(fieldset).toBeTruthy();
    expect(legend?.textContent?.trim()).toBe("Procedencia");
    expect(
      el.shadowRoot
        ?.querySelector(".strata-fieldset__hint")
        ?.textContent?.trim(),
    ).toBe("Origen del artículo.");
    expect(el.shadowRoot?.querySelector("slot")).toBeTruthy();
    expect(el.querySelector("strata-text-field")).toBeTruthy();
  });

  it("uses the legend slot when the legend prop is empty", async () => {
    await mountHtml(
      '<strata-fieldset><span slot="legend">Slot legend</span></strata-fieldset>',
    );
    const el = document.querySelector("strata-fieldset") as HTMLElement;
    expect(
      el.shadowRoot?.querySelector('legend slot[name="legend"]'),
    ).toBeTruthy();
    expect(el.textContent).toContain("Slot legend");
  });

  it("disabled propagates to descendant form-associated controls and clears FormData", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-fieldset legend="Grupo" disabled>
          <strata-text-field name="title" label="Título" value="Hola"></strata-text-field>
        </strata-fieldset>
      </form>
    `);
    const fieldset = form.querySelector("strata-fieldset") as HTMLElement & {
      disabled: boolean;
      updateComplete: Promise<unknown>;
    };
    const control = form.querySelector("strata-text-field") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    await fieldset.updateComplete;
    await control.updateComplete;
    expect(fieldset.getAttribute("disabled")).toBe("");
    expect(control.shadowRoot?.querySelector("input")?.disabled).toBe(true);
    expect(new FormData(form).get("title")).toBeNull();

    fieldset.disabled = false;
    await fieldset.updateComplete;
    await control.updateComplete;
    expect(control.shadowRoot?.querySelector("input")?.disabled).toBe(false);
    expect(new FormData(form).get("title")).toBe("Hola");
  });
});

describe("strata-form-row", () => {
  it("reflects columns and renders slotted controls", async () => {
    await mountHtml(`
      <strata-form-row columns="3">
        <strata-text-field name="a" label="A"></strata-text-field>
        <strata-text-field name="b" label="B"></strata-text-field>
      </strata-form-row>
    `);
    const el = document.querySelector("strata-form-row") as HTMLElement;
    expect(el.getAttribute("columns")).toBe("3");
    expect(el.querySelectorAll("strata-text-field").length).toBe(2);
    expect(el.shadowRoot?.querySelector(".strata-form-row slot")).toBeTruthy();
  });

  it("defaults to one column", async () => {
    await mountHtml("<strata-form-row></strata-form-row>");
    const el = document.querySelector("strata-form-row") as HTMLElement & {
      columns: number;
    };
    expect(el.columns).toBe(1);
  });
});

describe("strata-form-actions", () => {
  it("renders slotted actions", async () => {
    await mountHtml(`
      <strata-form-actions>
        <strata-button type="submit" label="Guardar"></strata-button>
      </strata-form-actions>
    `);
    const el = document.querySelector("strata-form-actions") as HTMLElement;
    expect(
      el.shadowRoot?.querySelector(".strata-form-actions slot"),
    ).toBeTruthy();
    expect(el.querySelector("strata-button")).toBeTruthy();
  });
});
