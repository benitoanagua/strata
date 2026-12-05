import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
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

type ButtonEl = HTMLElement & {
  updateComplete: Promise<unknown>;
  click: () => void;
};

describe("strata-button confirm-* (destructive confirmation)", () => {
  it("submit click opens a modal instead of submitting; confirm submits once with the submitter", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-text-field name="title" label="Título" value="Hola" required></strata-text-field>
        <strata-button
          type="submit"
          label="Eliminar"
          color="error"
          name="intent"
          value="delete"
          confirm-title="Eliminar artículo"
          confirm-message="Esta acción no se puede deshacer."
          confirm-label="Sí, eliminar"
        ></strata-button>
      </form>
    `);
    const button = form.querySelector("strata-button") as ButtonEl;
    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    form.addEventListener("submit", onSubmit);

    button.click();
    await button.updateComplete;
    expect(onSubmit).not.toHaveBeenCalled();

    const modal = button.querySelector("strata-modal") as ButtonEl & {
      updateComplete: Promise<unknown>;
    };
    expect(modal).toBeTruthy();
    await modal.updateComplete;
    expect(modal.getAttribute("open")).toBe("");
    expect(modal.shadowRoot?.textContent).toContain("Eliminar artículo");
    // The message is slotted light DOM, not shadow content.
    expect(modal.textContent).toContain("Esta acción no se puede deshacer.");

    // Confirm button (in the modal actions slot) submits exactly once.
    const confirmBtn = modal.querySelector(
      'strata-button[slot="actions"]',
    ) as ButtonEl;
    confirmBtn.click();
    await modal.updateComplete;
    await button.updateComplete;
    expect(onSubmit).toHaveBeenCalledTimes(1);
    const submitter = (onSubmit.mock.calls[0][0] as SubmitEvent).submitter;
    expect(submitter?.getAttribute("name")).toBe("intent");
    expect(submitter?.getAttribute("value")).toBe("delete");
    expect(new FormData(form, submitter as HTMLElement).get("intent")).toBe(
      "delete",
    );
    expect(new FormData(form, submitter as HTMLElement).get("title")).toBe(
      "Hola",
    );

    // Modal closed after confirming (no double submit on further clicks).
    expect(modal.getAttribute("open")).toBeNull();
    button.click();
    await button.updateComplete;
    await modal.updateComplete;
    expect(onSubmit).toHaveBeenCalledTimes(1); // reopens modal, does not submit
  });

  it("cancel closes the modal without submitting", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-button
          type="submit"
          label="Eliminar"
          confirm-title="Eliminar"
        ></strata-button>
      </form>
    `);
    const button = form.querySelector("strata-button") as ButtonEl;
    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    form.addEventListener("submit", onSubmit);

    button.click();
    await button.updateComplete;
    const modal = button.querySelector("strata-modal") as ButtonEl & {
      updateComplete: Promise<unknown>;
    };
    await modal.updateComplete;
    const cancelBtn = modal.querySelectorAll(
      'strata-button[slot="actions"]',
    )[1] as ButtonEl;
    cancelBtn.click();
    await button.updateComplete;
    expect(onSubmit).not.toHaveBeenCalled();
    expect(
      button.querySelector("strata-modal")?.getAttribute("open"),
    ).toBeNull();
  });

  it("respects formnovalidate: confirm submits even when a required field is empty", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-text-field name="title" label="Título" required></strata-text-field>
        <strata-button
          type="submit"
          label="Publicar"
          formnovalidate
          confirm-title="¿Publicar?"
        ></strata-button>
      </form>
    `);
    const button = form.querySelector("strata-button") as ButtonEl;
    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    form.addEventListener("submit", onSubmit);

    button.click();
    await button.updateComplete;
    const modal = button.querySelector("strata-modal") as ButtonEl;
    const confirmBtn = modal.querySelector(
      'strata-button[slot="actions"]',
    ) as ButtonEl;
    confirmBtn.click();
    await button.updateComplete;
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("without confirm-* attributes the submit stays direct", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-text-field name="title" label="Título" value="ok" required></strata-text-field>
        <strata-button type="submit" label="Guardar"></strata-button>
      </form>
    `);
    const button = form.querySelector("strata-button") as ButtonEl;
    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    form.addEventListener("submit", onSubmit);
    button.click();
    await button.updateComplete;
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(button.querySelector("strata-modal")).toBeNull();
  });
});
