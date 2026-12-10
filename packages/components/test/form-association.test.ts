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

describe("strata-select form association", () => {
  it("submits value, validates required, and resets", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-select name="region" label="Region" required>
          <option value="">Choose...</option>
          <option value="andean">Andina</option>
          <option value="chaco">Chaco</option>
        </strata-select>
      </form>
    `);
    const sel = form.querySelector("strata-select") as HTMLElement & {
      value: string;
      checkValidity: () => boolean;
      reportValidity: () => boolean;
      validity: ValidityState;
      updateComplete: Promise<unknown>;
    };

    expect(sel.checkValidity()).toBe(false);
    expect(sel.validity.valueMissing).toBe(true);
    expect(sel.reportValidity()).toBe(false);
    await sel.updateComplete;
    expect(sel.shadowRoot?.querySelector('[role="alert"]')).toBeTruthy();

    sel.value = "andean";
    await sel.updateComplete;
    expect(sel.checkValidity()).toBe(true);
    expect(new FormData(form).get("region")).toBe("andean");
    expect(sel.shadowRoot?.querySelector('[role="alert"]')).toBeNull();

    form.reset();
    await sel.updateComplete;
    expect(sel.value).toBe("");
    expect(sel.checkValidity()).toBe(false);

    triggerFormStateRestore(sel, "chaco");
    await sel.updateComplete;
    expect(new FormData(form).get("region")).toBe("chaco");
  });
});

describe("strata-checkbox and strata-switch form association", () => {
  it("strata-checkbox submits value only when checked, validates required, and resets", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-checkbox name="terms" label="Accept" value="yes" required></strata-checkbox>
      </form>
    `);
    const cb = form.querySelector("strata-checkbox") as HTMLElement & {
      checked: boolean;
      checkValidity: () => boolean;
      reportValidity: () => boolean;
      validity: ValidityState;
      updateComplete: Promise<unknown>;
    };

    expect(new FormData(form).get("terms")).toBeNull();
    expect(cb.reportValidity()).toBe(false);
    await cb.updateComplete;
    expect(cb.validity.valueMissing).toBe(true);
    expect(cb.shadowRoot?.querySelector('[role="alert"]')).toBeTruthy();

    const input = cb.shadowRoot?.querySelector("input") as HTMLInputElement;
    input.click();
    await cb.updateComplete;
    expect(cb.checked).toBe(true);
    expect(cb.checkValidity()).toBe(true);
    expect(new FormData(form).get("terms")).toBe("yes");

    form.reset();
    await cb.updateComplete;
    expect(cb.checked).toBe(false);
    expect(new FormData(form).get("terms")).toBeNull();

    triggerFormStateRestore(cb, "yes");
    await cb.updateComplete;
    expect(cb.checked).toBe(true);
    expect(new FormData(form).get("terms")).toBe("yes");

    triggerFormDisabled(cb, true);
    await cb.updateComplete;
    expect(new FormData(form).get("terms")).toBeNull();
  });

  it("strata-switch participates in FormData, required validation, and reset", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-switch name="notify" label="Notify" checked required></strata-switch>
      </form>
    `);
    const sw = form.querySelector("strata-switch") as HTMLElement & {
      checked: boolean;
      checkValidity: () => boolean;
      reportValidity: () => boolean;
      updateComplete: Promise<unknown>;
    };

    expect(new FormData(form).get("notify")).toBe("on");
    expect(sw.checkValidity()).toBe(true);

    sw.shadowRoot?.querySelector("button")?.click();
    await sw.updateComplete;
    expect(sw.checked).toBe(false);
    expect(new FormData(form).get("notify")).toBeNull();
    expect(sw.reportValidity()).toBe(false);
    await sw.updateComplete;
    expect(sw.shadowRoot?.querySelector('[role="alert"]')).toBeTruthy();

    form.reset();
    await sw.updateComplete;
    expect(sw.checked).toBe(true);
    expect(new FormData(form).get("notify")).toBe("on");
  });
});

describe("strata-radio and strata-radio-group form association", () => {
  it("submits selected value via RadioGroup without duplicates and handles reset", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-radio-group name="plan" label="Plan" required>
          <strata-radio label="Starter" value="starter"></strata-radio>
          <strata-radio label="Pro" value="pro"></strata-radio>
        </strata-radio-group>
      </form>
    `);
    const group = form.querySelector("strata-radio-group") as HTMLElement & {
      value: string;
      checkValidity: () => boolean;
      reportValidity: () => boolean;
      validity: ValidityState;
      updateComplete: Promise<unknown>;
    };
    const [r1, r2] = Array.from(form.querySelectorAll("strata-radio")) as Array<
      HTMLElement & {
        checked: boolean;
        updateComplete: Promise<unknown>;
      }
    >;

    expect(group.reportValidity()).toBe(false);
    await group.updateComplete;
    expect(group.validity.valueMissing).toBe(true);
    expect(group.shadowRoot?.querySelector('[role="alert"]')).toBeTruthy();

    r2.shadowRoot?.querySelector("input")?.click();
    await r2.updateComplete;
    await r1.updateComplete;
    await group.updateComplete;

    expect(group.value).toBe("pro");
    expect(r2.checked).toBe(true);
    expect(r1.checked).toBe(false);
    expect(group.checkValidity()).toBe(true);
    expect(new FormData(form).getAll("plan")).toEqual(["pro"]);

    form.reset();
    await group.updateComplete;
    await r2.updateComplete;
    expect(group.value).toBe("");
    expect(r2.checked).toBe(false);
    expect(new FormData(form).getAll("plan")).toEqual([]);
  });

  it("supports standalone strata-radio controls sharing a name", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-radio name="tier" label="Free" value="free" required></strata-radio>
        <strata-radio name="tier" label="Paid" value="paid"></strata-radio>
      </form>
    `);
    const [r1, r2] = Array.from(form.querySelectorAll("strata-radio")) as Array<
      HTMLElement & {
        checked: boolean;
        checkValidity: () => boolean;
        updateComplete: Promise<unknown>;
      }
    >;

    expect(r1.checkValidity()).toBe(false);

    r2.shadowRoot?.querySelector("input")?.click();
    await r2.updateComplete;
    await r1.updateComplete;
    expect(r1.checkValidity()).toBe(true);
    expect(new FormData(form).getAll("tier")).toEqual(["paid"]);
  });
});

describe("strata-slider and strata-file-upload form association", () => {
  it("strata-slider submits numeric value, validates bounds, and resets", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-slider name="volume" value="40" min="0" max="100" step="10"></strata-slider>
      </form>
    `);
    const sl = form.querySelector("strata-slider") as HTMLElement & {
      value: number;
      checkValidity: () => boolean;
      reportValidity: () => boolean;
      validity: ValidityState;
      updateComplete: Promise<unknown>;
    };

    expect(new FormData(form).get("volume")).toBe("40");

    sl.value = 150;
    await sl.updateComplete;
    expect(sl.reportValidity()).toBe(false);
    await sl.updateComplete;
    expect(sl.validity.rangeOverflow).toBe(true);
    expect(sl.shadowRoot?.querySelector('[role="alert"]')).toBeTruthy();

    form.reset();
    await sl.updateComplete;
    expect(sl.value).toBe(40);
    expect(new FormData(form).get("volume")).toBe("40");
  });

  it("strata-file-upload sets FormData with File entries, validates required, and resets", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-file-upload name="attachments" multiple required></strata-file-upload>
      </form>
    `);
    const fu = form.querySelector("strata-file-upload") as HTMLElement & {
      files: File[];
      checkValidity: () => boolean;
      reportValidity: () => boolean;
      validity: ValidityState;
      updateComplete: Promise<unknown>;
    };

    expect(fu.reportValidity()).toBe(false);
    await fu.updateComplete;
    expect(fu.validity.valueMissing).toBe(true);
    expect(fu.shadowRoot?.querySelector('[role="alert"]')).toBeTruthy();

    const input = fu.shadowRoot?.querySelector("input") as HTMLInputElement;
    const f1 = new File(["alpha"], "a.txt", { type: "text/plain" });
    const f2 = new File(["beta"], "b.txt", { type: "text/plain" });
    Object.defineProperty(input, "files", {
      value: [f1, f2],
      configurable: true,
    });
    input.dispatchEvent(new Event("change", { bubbles: true }));
    await fu.updateComplete;

    expect(fu.checkValidity()).toBe(true);
    expect(fu.files).toHaveLength(2);
    const submitted = new FormData(form).getAll("attachments") as File[];
    expect(submitted).toHaveLength(2);
    expect(submitted.map((f) => f.name)).toEqual(["a.txt", "b.txt"]);

    form.reset();
    await fu.updateComplete;
    expect(fu.files).toHaveLength(0);
    expect(new FormData(form).getAll("attachments")).toEqual([]);
    expect(fu.checkValidity()).toBe(false);

    triggerFormDisabled(fu, true);
    await fu.updateComplete;
    expect(fu.checkValidity()).toBe(true);
  });
});

describe("nested strata-radio-group isolation", () => {
  it("does not absorb nested group's radios into the parent value", async () => {
    const form = await mountHtml<HTMLFormElement>(`
      <form>
        <strata-radio-group name="outer" label="Outer" value="outer-choice">
          <strata-radio value="outer-choice" label="Outer choice" checked></strata-radio>
          <strata-radio-group name="inner" label="Inner" value="inner-choice">
            <strata-radio value="inner-choice" label="Inner choice" checked></strata-radio>
            <strata-radio value="inner-other" label="Inner other"></strata-radio>
          </strata-radio-group>
        </strata-radio-group>
      </form>
    `);
    const groups = Array.from(
      form.querySelectorAll("strata-radio-group"),
    ) as Array<
      HTMLElement & { value: string; updateComplete: Promise<unknown> }
    >;
    const [outer, inner] = groups;
    await Promise.all(groups.map((group) => group.updateComplete));

    expect(outer.value).toBe("outer-choice");
    expect(inner.value).toBe("inner-choice");

    const innerOther = form.querySelector(
      'strata-radio[value="inner-other"]',
    ) as HTMLElement & { updateComplete: Promise<unknown> };
    innerOther.shadowRoot?.querySelector("input")?.click();
    await innerOther.updateComplete;
    await inner.updateComplete;
    await outer.updateComplete;

    expect(inner.value).toBe("inner-other");
    expect(outer.value).toBe("outer-choice");
  });
});
