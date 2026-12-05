import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  installFormInternalsPolyfill,
  triggerFormDisabled,
  triggerFormStateRestore,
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

describe("strata-button form association", () => {
  it("submits associated form once with submitter and formaction/formmethod attributes", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form action="/default" method="get">
        <strata-text-field name="title" value="Wiki"></strata-text-field>
        <strata-button
          type="submit"
          label="Publish"
          name="intent"
          value="publish"
          formaction="/publish"
          formmethod="post"
        ></strata-button>
      </form>
    `);

    const button = form.querySelector("strata-button") as HTMLElement & {
      form: HTMLFormElement | null;
    };
    expect(
      (button.constructor as unknown as { formAssociated?: boolean })
        .formAssociated,
    ).toBe(true);
    expect(button.form).toBe(form);

    let submitCount = 0;
    let submission: {
      submitter: HTMLElement | null;
      data: FormData;
    } | null = null;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submitCount += 1;
      const se = e as SubmitEvent;
      submission = {
        submitter: se.submitter,
        data: new FormData(form, se.submitter),
      };
    });

    button.click();

    expect(submitCount).toBe(1);
    expect(submission).not.toBeNull();
    const { submitter, data } = submission!;
    expect(submitter).toBe(button.querySelector("button"));
    expect(submitter?.getAttribute("formaction")).toBe("/publish");
    expect(submitter?.getAttribute("formmethod")).toBe("post");
    expect(data.get("title")).toBe("Wiki");
    expect(data.get("intent")).toBe("publish");
  });

  it("supports external form association via form attribute and resets on type=reset", async () => {
    document.body.innerHTML = `
      <form id="ext-form">
        <strata-text-field name="q" value="initial"></strata-text-field>
      </form>
      <strata-button type="submit" form="ext-form" label="Send"></strata-button>
      <strata-button type="reset" form="ext-form" label="Reset"></strata-button>
      <strata-button type="button" form="ext-form" label="Noop"></strata-button>
    `;
    const form = document.getElementById("ext-form") as HTMLFormElement;
    const tf = form.querySelector("strata-text-field") as HTMLElement & {
      value: string;
      updateComplete: Promise<unknown>;
    };
    const [submitBtn, resetBtn, plainBtn] = Array.from(
      document.querySelectorAll("strata-button"),
    ) as Array<HTMLElement & { updateComplete: Promise<unknown> }>;
    await Promise.all([
      tf.updateComplete,
      submitBtn.updateComplete,
      resetBtn.updateComplete,
      plainBtn.updateComplete,
    ]);

    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    form.addEventListener("submit", onSubmit);

    plainBtn.click();
    expect(onSubmit).not.toHaveBeenCalled();

    tf.value = "changed";
    await tf.updateComplete;
    expect(new FormData(form).get("q")).toBe("changed");

    resetBtn.click();
    await tf.updateComplete;
    expect(tf.value).toBe("initial");
    expect(new FormData(form).get("q")).toBe("initial");

    submitBtn.click();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("blocks submission when disabled, loading, or form-disabled", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-button type="submit" label="Disabled" disabled></strata-button>
        <strata-button type="submit" label="Loading" loading></strata-button>
        <strata-button type="submit" label="Fieldset"></strata-button>
      </form>
    `);
    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    form.addEventListener("submit", onSubmit);

    const [disabledBtn, loadingBtn, fieldsetBtn] = Array.from(
      form.querySelectorAll("strata-button"),
    ) as Array<HTMLElement & { updateComplete: Promise<unknown> }>;

    disabledBtn.click();
    loadingBtn.click();
    expect(onSubmit).not.toHaveBeenCalled();

    triggerFormDisabled(fieldsetBtn, true);
    await fieldsetBtn.updateComplete;
    fieldsetBtn.click();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(
      (fieldsetBtn.querySelector("button") as HTMLButtonElement).disabled,
    ).toBe(true);
  });
});

describe("strata-text-field form association", () => {
  it("submits value, validates required/pattern/minlength/maxlength, and shows error zone", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-text-field
          name="username"
          label="Username"
          required
          minlength="3"
          maxlength="8"
          pattern="[a-z]+"
        ></strata-text-field>
      </form>
    `);
    const tf = form.querySelector("strata-text-field") as HTMLElement & {
      value: string;
      checkValidity: () => boolean;
      reportValidity: () => boolean;
      validity: ValidityState;
      validationMessage: string;
      updateComplete: Promise<unknown>;
    };

    expect(tf.checkValidity()).toBe(false);
    expect(tf.validity.valueMissing).toBe(true);
    // Silent checkValidity does not display error alert yet
    expect(tf.shadowRoot?.querySelector('[role="alert"]')).toBeNull();

    expect(tf.reportValidity()).toBe(false);
    await tf.updateComplete;
    const alert = tf.shadowRoot?.querySelector('[role="alert"]');
    const input = tf.shadowRoot?.querySelector("input");
    expect(alert?.textContent).toContain(tf.validationMessage);
    expect(input?.getAttribute("aria-invalid")).toBe("true");
    expect(input?.getAttribute("aria-describedby")).toBe(alert?.id);

    tf.value = "ab";
    await tf.updateComplete;
    expect(tf.checkValidity()).toBe(false);
    expect(tf.validity.tooShort).toBe(true);

    tf.value = "ABCDEFGHI";
    await tf.updateComplete;
    expect(tf.checkValidity()).toBe(false);
    expect(tf.validity.tooLong).toBe(true);

    tf.value = "abc1";
    await tf.updateComplete;
    expect(tf.checkValidity()).toBe(false);
    expect(tf.validity.patternMismatch).toBe(true);

    tf.value = "alice";
    await tf.updateComplete;
    expect(tf.checkValidity()).toBe(true);
    expect(tf.shadowRoot?.querySelector('[role="alert"]')).toBeNull();
    expect(new FormData(form).get("username")).toBe("alice");
  });

  it("handles reset, disabled, and state restore callbacks", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-text-field name="nick" value="ana" required></strata-text-field>
      </form>
    `);
    const tf = form.querySelector("strata-text-field") as HTMLElement & {
      value: string;
      checkValidity: () => boolean;
      updateComplete: Promise<unknown>;
    };

    triggerFormStateRestore(tf, "restored");
    await tf.updateComplete;
    expect(tf.value).toBe("restored");
    expect(new FormData(form).get("nick")).toBe("restored");

    form.reset();
    await tf.updateComplete;
    expect(tf.value).toBe("ana");
    expect(new FormData(form).get("nick")).toBe("ana");

    triggerFormDisabled(tf, true);
    await tf.updateComplete;
    expect(new FormData(form).get("nick")).toBeNull();
    expect(tf.checkValidity()).toBe(true);
  });
});

describe("strata-search-field, strata-number-field, strata-date-field form association", () => {
  it("strata-search-field participates in FormData, validation and reset", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-search-field name="query" value="wiki" required minlength="2"></strata-search-field>
      </form>
    `);
    const sf = form.querySelector("strata-search-field") as HTMLElement & {
      value: string;
      reportValidity: () => boolean;
      validity: ValidityState;
      updateComplete: Promise<unknown>;
    };
    expect(new FormData(form).get("query")).toBe("wiki");

    sf.value = "a";
    await sf.updateComplete;
    expect(sf.reportValidity()).toBe(false);
    await sf.updateComplete;
    expect(sf.validity.tooShort).toBe(true);
    expect(sf.shadowRoot?.querySelector('[role="alert"]')).toBeTruthy();

    form.reset();
    await sf.updateComplete;
    expect(sf.value).toBe("wiki");
    expect(sf.shadowRoot?.querySelector('[role="alert"]')).toBeNull();
  });

  it("strata-number-field validates min/max/step/required and resets", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-number-field name="qty" value="4" min="2" max="10" step="2" required></strata-number-field>
      </form>
    `);
    const nf = form.querySelector("strata-number-field") as HTMLElement & {
      value: number;
      checkValidity: () => boolean;
      reportValidity: () => boolean;
      validity: ValidityState;
      updateComplete: Promise<unknown>;
    };
    expect(new FormData(form).get("qty")).toBe("4");
    expect(nf.checkValidity()).toBe(true);

    nf.value = 1;
    await nf.updateComplete;
    expect(nf.checkValidity()).toBe(false);
    expect(nf.validity.rangeUnderflow).toBe(true);

    nf.value = 12;
    await nf.updateComplete;
    expect(nf.checkValidity()).toBe(false);
    expect(nf.validity.rangeOverflow).toBe(true);

    nf.value = 5;
    await nf.updateComplete;
    expect(nf.reportValidity()).toBe(false);
    await nf.updateComplete;
    expect(nf.validity.stepMismatch).toBe(true);
    expect(nf.shadowRoot?.querySelector('[role="alert"]')).toBeTruthy();

    const input = nf.shadowRoot?.querySelector("input") as HTMLInputElement;
    input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await nf.updateComplete;
    expect(nf.checkValidity()).toBe(false);
    expect(nf.validity.valueMissing).toBe(true);
    expect(new FormData(form).get("qty")).toBeNull();

    form.reset();
    await nf.updateComplete;
    expect(nf.value).toBe(4);
    expect(new FormData(form).get("qty")).toBe("4");
  });

  it("strata-date-field validates required/min/max and participates in FormData", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-date-field
          name="published"
          value="2026-06-15"
          min="2026-01-01"
          max="2026-12-31"
          required
        ></strata-date-field>
      </form>
    `);
    const df = form.querySelector("strata-date-field") as HTMLElement & {
      value: string;
      checkValidity: () => boolean;
      reportValidity: () => boolean;
      validity: ValidityState;
      updateComplete: Promise<unknown>;
    };
    expect(new FormData(form).get("published")).toBe("2026-06-15");

    df.value = "2025-12-31";
    await df.updateComplete;
    expect(df.checkValidity()).toBe(false);
    expect(df.validity.rangeUnderflow).toBe(true);

    df.value = "2027-01-01";
    await df.updateComplete;
    expect(df.reportValidity()).toBe(false);
    await df.updateComplete;
    expect(df.validity.rangeOverflow).toBe(true);
    expect(df.shadowRoot?.querySelector('[role="alert"]')).toBeTruthy();

    form.reset();
    await df.updateComplete;
    expect(df.value).toBe("2026-06-15");
    expect(new FormData(form).get("published")).toBe("2026-06-15");
  });
});
