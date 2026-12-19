import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { CSSResult } from "lit";
import { installFormInternalsPolyfill } from "./helpers/form-internals-polyfill.js";
import "../src/elements/index.js";
import { StrataSearchField } from "../src/elements/SearchField/SearchField.js";

beforeAll(() => {
  installFormInternalsPolyfill();
});

afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.removeAttribute("lang");
});

type SearchFieldEl = StrataSearchField & {
  updateComplete: Promise<unknown>;
  shadowRoot: ShadowRoot;
};

async function mount<T extends HTMLElement = SearchFieldEl>(
  markup: string,
): Promise<T> {
  document.body.innerHTML = markup;
  const el = document.body.firstElementChild as T;
  const elements = [el, ...Array.from(el.querySelectorAll("*"))];
  await Promise.all(
    elements.map(
      (node) =>
        (node as unknown as { updateComplete?: Promise<unknown> })
          .updateComplete,
    ),
  );
  return el;
}

function inner(sf: SearchFieldEl) {
  return {
    input: sf.shadowRoot.querySelector("input") as HTMLInputElement,
    clear: sf.shadowRoot.querySelector(
      ".strata-search-field__clear",
    ) as HTMLButtonElement | null,
    searchIcon: sf.shadowRoot.querySelector(
      'iconify-icon[icon="carbon:search"]',
    ),
  };
}

describe("strata-search-field clear button", () => {
  it("keeps the decorative search icon visible with and without a value", async () => {
    const empty = await mount(`<strata-search-field></strata-search-field>`);
    expect(inner(empty).searchIcon).toBeTruthy();
    empty.remove();

    const filled = await mount(
      `<strata-search-field value="wiki"></strata-search-field>`,
    );
    expect(inner(filled).searchIcon).toBeTruthy();
    filled.remove();
  });

  it("hides the clear button when empty and shows it when a value exists", async () => {
    const sf = await mount(`<strata-search-field></strata-search-field>`);
    expect(inner(sf).clear).toBeNull();

    sf.value = "wiki";
    await sf.updateComplete;
    expect(inner(sf).clear).toBeTruthy();

    sf.value = "";
    await sf.updateComplete;
    expect(inner(sf).clear).toBeNull();
    sf.remove();
  });

  it("renders a type=button with a localized accessible name and carbon:close icon", async () => {
    const sf = await mount(
      `<strata-search-field value="wiki"></strata-search-field>`,
    );
    const clear = inner(sf).clear!;
    expect(clear.tagName).toBe("BUTTON");
    expect(clear.type).toBe("button");
    expect(clear.getAttribute("aria-label")).toBe("Clear search");
    expect(clear.textContent?.trim()).toBe("");
    const icon = clear.querySelector("iconify-icon");
    expect(icon?.getAttribute("icon")).toBe("carbon:close");
    expect(icon?.getAttribute("aria-hidden")).toBe("true");
    sf.remove();
  });

  it("localizes the clear button name", async () => {
    document.documentElement.setAttribute("lang", "es");
    const sf = await mount(
      `<strata-search-field value="wiki"></strata-search-field>`,
    );
    expect(inner(sf).clear?.getAttribute("aria-label")).toBe("Borrar búsqueda");
    sf.remove();
  });

  it("clears the value, syncs form state and emits strata-input + strata-change", async () => {
    const form = await mount<HTMLFormElement>(`
      <form>
        <strata-search-field name="q" value="wiki" required></strata-search-field>
      </form>
    `);
    const sf = form.querySelector("strata-search-field") as SearchFieldEl;
    await sf.updateComplete;

    const events: string[] = [];
    const details: unknown[] = [];
    sf.addEventListener("strata-input", (e) => {
      events.push("strata-input");
      details.push((e as CustomEvent).detail.value);
    });
    sf.addEventListener("strata-change", (e) => {
      events.push("strata-change");
      details.push((e as CustomEvent).detail.value);
    });

    const { clear, input } = inner(sf);
    clear!.click();
    await sf.updateComplete;

    expect(sf.value).toBe("");
    expect(input.value).toBe("");
    expect(new FormData(form).get("q")).toBe("");
    expect(events).toEqual(["strata-input", "strata-change"]);
    expect(details).toEqual(["", ""]);
    sf.remove();
    form.remove();
  });

  it("returns focus to the input after clearing", async () => {
    const sf = await mount(
      `<strata-search-field value="wiki"></strata-search-field>`,
    );
    const { clear, input } = inner(sf);
    clear!.focus();
    clear!.click();
    await sf.updateComplete;
    expect(sf.shadowRoot.activeElement).toBe(input);
    sf.remove();
  });

  it("does not submit the parent form", async () => {
    const form = await mount<HTMLFormElement>(`
      <form>
        <strata-search-field name="q" value="wiki"></strata-search-field>
        <button type="submit">Go</button>
      </form>
    `);
    const sf = form.querySelector("strata-search-field") as SearchFieldEl;
    await sf.updateComplete;

    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    form.addEventListener("submit", onSubmit);

    inner(sf).clear!.click();
    await sf.updateComplete;

    expect(onSubmit).not.toHaveBeenCalled();
    sf.remove();
    form.remove();
  });

  it("disabled field renders a disabled clear button that does nothing", async () => {
    const sf = await mount(
      `<strata-search-field value="wiki" disabled></strata-search-field>`,
    );
    const clear = inner(sf).clear!;
    expect(clear.disabled).toBe(true);

    const onInput = vi.fn();
    const onChange = vi.fn();
    sf.addEventListener("strata-input", onInput);
    sf.addEventListener("strata-change", onChange);

    clear.click();
    await sf.updateComplete;

    expect(sf.value).toBe("wiki");
    expect(inner(sf).input.value).toBe("wiki");
    expect(onInput).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    sf.remove();
  });

  it("suppresses the native browser search cancel decoration", () => {
    const cssText = (StrataSearchField.styles as unknown as CSSResult[])
      .map((style) => style.cssText)
      .join("\n");
    expect(cssText).toContain("::-webkit-search-cancel-button");
    expect(cssText).toContain("appearance: none");
  });

  it("keeps input accessible name and validation behavior", async () => {
    const sf = await mount(
      `<strata-search-field label="Site search" value="wiki" required></strata-search-field>`,
    );
    const { input } = inner(sf);
    expect(input.getAttribute("aria-label")).toBe("Site search");
    expect(input.getAttribute("type")).toBe("search");

    sf.value = "";
    await sf.updateComplete;
    expect(sf.checkValidity()).toBe(false);
    expect(sf.validity.valueMissing).toBe(true);
    sf.remove();
  });
});
