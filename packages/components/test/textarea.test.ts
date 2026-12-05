import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  installFormInternalsPolyfill,
  triggerFormDisabled,
} from "./helpers/form-internals-polyfill.js";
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
  return root;
}

type TextareaEl = HTMLElement & {
  value: string;
  updateComplete: Promise<unknown>;
  form: HTMLFormElement | null;
  checkValidity: () => boolean;
  reportValidity: () => boolean;
};

describe("strata-textarea", () => {
  it("associates the label with the inner textarea and applies rows/resize/spellcheck", async () => {
    await mountHtml(
      '<strata-textarea label="Bio" rows="5" resize="none" spellcheck="false"></strata-textarea>',
    );
    const el = document.querySelector("strata-textarea") as TextareaEl;
    const textarea = el.shadowRoot?.querySelector("textarea");
    const label = el.shadowRoot?.querySelector("label");
    expect(label?.getAttribute("for")).toBe(textarea?.id);
    expect(label?.textContent).toBe("Bio");
    expect(textarea?.getAttribute("rows")).toBe("5");
    expect(textarea?.getAttribute("data-resize")).toBe("none");
    expect(textarea?.getAttribute("spellcheck")).toBe("false");
  });

  it("preserves newlines in value, FormData and strata-input events", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-textarea name="body" label="Body" value="line one&#10;line two"></strata-textarea>
      </form>
    `);
    const el = form.querySelector("strata-textarea") as TextareaEl;
    const textarea = el.shadowRoot?.querySelector("textarea")!;
    expect(el.value).toBe("line one\nline two");
    expect(textarea.value).toBe("line one\nline two");
    expect(new FormData(form).get("body")).toBe("line one\nline two");

    const onInput = vi.fn();
    el.addEventListener("strata-input", onInput);
    textarea.value = "a\nb\nc";
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
    await el.updateComplete;
    expect(el.value).toBe("a\nb\nc");
    expect(onInput).toHaveBeenCalledTimes(1);
    expect((onInput.mock.calls[0][0] as CustomEvent).detail).toEqual({
      value: "a\nb\nc",
    });
    expect(new FormData(form).get("body")).toBe("a\nb\nc");
  });

  it("renders an aria-live polite counter only with counter + maxlength and updates it", async () => {
    await mountHtml(
      '<strata-textarea label="Bio" maxlength="10" counter value="hola"></strata-textarea>',
    );
    const el = document.querySelector("strata-textarea") as TextareaEl;
    const counter = () =>
      el.shadowRoot?.querySelector(".strata-textarea__counter");
    expect(counter()?.getAttribute("aria-live")).toBe("polite");
    expect(counter()?.textContent?.trim()).toBe("4 / 10");

    const textarea = el.shadowRoot?.querySelector("textarea")!;
    textarea.value = "hola mundo";
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
    await el.updateComplete;
    expect(counter()?.textContent?.trim()).toBe("10 / 10");

    // Without counter, no live region is rendered.
    document.body.innerHTML =
      '<strata-textarea label="Bio" maxlength="10"></strata-textarea>';
    const plain = document.querySelector("strata-textarea") as TextareaEl;
    await plain.updateComplete;
    expect(
      plain.shadowRoot?.querySelector(".strata-textarea__counter"),
    ).toBeNull();
  });

  it("links hint and error via aria-describedby and renders the error as role=alert", async () => {
    await mountHtml(
      '<strata-textarea label="Bio" hint="Ayuda" error error-message="Obligatorio"></strata-textarea>',
    );
    const el = document.querySelector("strata-textarea") as TextareaEl;
    const textarea = el.shadowRoot?.querySelector("textarea")!;
    const describedBy = textarea.getAttribute("aria-describedby") ?? "";
    const ids = describedBy.split(/\s+/);
    expect(ids).toHaveLength(2);
    const hint = el.shadowRoot?.querySelector(`[id='${ids[0]}']`);
    const alert = el.shadowRoot?.querySelector(`[id='${ids[1]}']`);
    expect(hint?.textContent).toBe("Ayuda");
    expect(alert?.getAttribute("role")).toBe("alert");
    expect(alert?.textContent).toContain("Obligatorio");
    expect(textarea.getAttribute("aria-invalid")).toBe("true");
  });

  it("validates required/minlength/maxlength and blocks reportValidity when empty", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-textarea name="body" label="Body" required minlength="3"></strata-textarea>
      </form>
    `);
    const el = form.querySelector("strata-textarea") as TextareaEl & {
      validity: ValidityState;
      reportValidity: () => boolean;
    };
    expect(el.checkValidity()).toBe(false);
    expect(el.reportValidity()).toBe(false);
    expect(el.validity.valid).toBe(false);
    await el.updateComplete;
    expect(
      el.shadowRoot?.querySelector('[role="alert"]')?.textContent,
    ).toContain("Please fill out this field.");

    el.value = "ab";
    await el.updateComplete;
    expect(el.checkValidity()).toBe(false); // tooShort
    el.value = "abc";
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
  });

  it("participates in form reset and fieldset[disabled]", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <fieldset>
          <strata-textarea name="body" label="Body" value="inicial"></strata-textarea>
        </fieldset>
      </form>
    `);
    const el = form.querySelector("strata-textarea") as TextareaEl;
    expect(new FormData(form).get("body")).toBe("inicial");

    el.value = "sucio";
    await el.updateComplete;
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe("inicial");
    expect(new FormData(form).get("body")).toBe("inicial");

    const fieldset = form.querySelector("fieldset")!;
    fieldset.setAttribute("disabled", "");
    triggerFormDisabled(el, true);
    await el.updateComplete;
    expect(new FormData(form).get("body")).toBeNull();
    expect(el.shadowRoot?.querySelector("textarea")?.disabled).toBe(true);
    expect(el.checkValidity()).toBe(true);
  });
});
