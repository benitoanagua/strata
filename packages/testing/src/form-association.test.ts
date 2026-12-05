/**
 * Cross-cutting form-association contract suite across all STRATA form controls
 * and strata-button.
 *
 * jsdom limitation (jsdom 26.1.0): `attachInternals()` only implements ARIA
 * reflection and omits `setFormValue`, `setValidity`, `checkValidity`,
 * `reportValidity`, `validity`, `validationMessage`, `internals.form`,
 * `FormData` collection for form-associated custom elements, `formResetCallback`,
 * `formDisabledCallback`, and `HTMLFormElement.prototype.requestSubmit`.
 * This suite installs a spec-faithful jsdom polyfill to exercise the component
 * contracts; real browser execution (Playwright/Chromium) is required to verify
 * native browser submission and constraint validation popups.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import "@strata-design-system/components";

interface ValidityFlags {
  badInput?: boolean;
  customError?: boolean;
  patternMismatch?: boolean;
  rangeOverflow?: boolean;
  rangeUnderflow?: boolean;
  stepMismatch?: boolean;
  tooLong?: boolean;
  tooShort?: boolean;
  typeMismatch?: boolean;
  valueMissing?: boolean;
}

function makeValidity(flags: ValidityFlags = {}): ValidityState {
  const keys: Array<keyof ValidityFlags> = [
    "badInput",
    "customError",
    "patternMismatch",
    "rangeOverflow",
    "rangeUnderflow",
    "stepMismatch",
    "tooLong",
    "tooShort",
    "typeMismatch",
    "valueMissing",
  ];
  const out: Record<string, boolean> = {};
  let invalid = false;
  for (const k of keys) {
    out[k] = Boolean(flags[k]);
    if (out[k]) invalid = true;
  }
  out.valid = !invalid;
  return out as unknown as ValidityState;
}

let polyfillInstalled = false;
function installPolyfill() {
  if (polyfillInstalled) return;
  polyfillInstalled = true;

  interface Rec {
    value: File | string | FormData | null;
    validity: ValidityState;
    message: string;
  }
  const recs = new WeakMap<HTMLElement, Rec>();
  const hostByInternals = new WeakMap<ElementInternals, HTMLElement>();
  const internalsByHost = new WeakMap<HTMLElement, ElementInternals>();

  const isFACE = (el: Element): el is HTMLElement =>
    Boolean(
      (el.constructor as unknown as { formAssociated?: boolean })
        .formAssociated,
    );
  const getRec = (el: HTMLElement): Rec => {
    let r = recs.get(el);
    if (!r) {
      r = { value: null, validity: makeValidity(), message: "" };
      recs.set(el, r);
    }
    return r;
  };
  const resolveForm = (el: HTMLElement): HTMLFormElement | null => {
    const id = el.getAttribute("form");
    if (id) {
      const target = el.ownerDocument?.getElementById(id);
      return target instanceof HTMLFormElement ? target : null;
    }
    return el.closest("form");
  };
  const isDisabled = (el: HTMLElement): boolean =>
    el.hasAttribute("disabled") || Boolean(el.closest("fieldset[disabled]"));
  const associated = (form: HTMLFormElement): HTMLElement[] =>
    Array.from(form.querySelectorAll("*")).filter(
      (el): el is HTMLElement => isFACE(el) && resolveForm(el) === form,
    );

  const origAttach = HTMLElement.prototype.attachInternals;
  HTMLElement.prototype.attachInternals = function (this: HTMLElement) {
    const existing = internalsByHost.get(this);
    if (existing) return existing;
    const internals = origAttach.call(this);
    internalsByHost.set(this, internals);
    hostByInternals.set(internals, this);
    getRec(this);
    return internals;
  };

  const proto = ElementInternals.prototype as unknown as Record<
    string,
    unknown
  >;
  Object.defineProperty(proto, "form", {
    configurable: true,
    get(this: ElementInternals) {
      const h = hostByInternals.get(this);
      return h ? resolveForm(h) : null;
    },
  });
  Object.defineProperty(proto, "willValidate", {
    configurable: true,
    get(this: ElementInternals) {
      const h = hostByInternals.get(this);
      return h ? !isDisabled(h) : false;
    },
  });
  Object.defineProperty(proto, "validity", {
    configurable: true,
    get(this: ElementInternals) {
      const h = hostByInternals.get(this);
      return h ? getRec(h).validity : makeValidity();
    },
  });
  Object.defineProperty(proto, "validationMessage", {
    configurable: true,
    get(this: ElementInternals) {
      const h = hostByInternals.get(this);
      return h ? getRec(h).message : "";
    },
  });
  proto.setFormValue = function (
    this: ElementInternals,
    value: File | string | FormData | null,
  ) {
    const h = hostByInternals.get(this);
    if (h) getRec(h).value = value;
  };
  proto.setValidity = function (
    this: ElementInternals,
    flags: ValidityFlags = {},
    message = "",
  ) {
    const h = hostByInternals.get(this);
    if (!h) return;
    const rec = getRec(h);
    rec.validity = makeValidity(flags);
    rec.message = rec.validity.valid ? "" : message;
  };
  proto.checkValidity = function (this: ElementInternals) {
    const h = hostByInternals.get(this);
    if (!h || isDisabled(h)) return true;
    const ok = getRec(h).validity.valid;
    if (!ok) h.dispatchEvent(new Event("invalid", { cancelable: true }));
    return ok;
  };
  proto.reportValidity = function (this: ElementInternals) {
    return (this as ElementInternals).checkValidity();
  };

  const OrigFormData = globalThis.FormData;
  class PolyFormData extends OrigFormData {
    constructor(form?: HTMLFormElement, submitter?: HTMLElement | null) {
      super(form);
      if (form) {
        for (const el of associated(form)) {
          if (isDisabled(el)) continue;
          const val = getRec(el).value;
          if (val instanceof OrigFormData) {
            for (const [k, v] of val.entries()) this.append(k, v);
          } else if (val !== null && val !== undefined) {
            const name = el.getAttribute("name");
            if (name) this.append(name, val);
          }
        }
        const sName = submitter?.getAttribute("name");
        if (sName) this.append(sName, submitter?.getAttribute("value") ?? "");
      }
    }
  }
  globalThis.FormData = PolyFormData as typeof FormData;

  const origReset = HTMLFormElement.prototype.reset;
  HTMLFormElement.prototype.reset = function (this: HTMLFormElement) {
    origReset.call(this);
    for (const el of associated(this)) {
      (
        el as unknown as { formResetCallback?: () => void }
      ).formResetCallback?.();
    }
  };

  const origReport = HTMLFormElement.prototype.reportValidity;
  HTMLFormElement.prototype.reportValidity = function (this: HTMLFormElement) {
    let ok = origReport.call(this);
    for (const el of associated(this)) {
      if (isDisabled(el)) continue;
      const fn = (el as unknown as { reportValidity?: () => boolean })
        .reportValidity;
      if (typeof fn === "function" && !fn.call(el)) ok = false;
    }
    return ok;
  };

  HTMLFormElement.prototype.requestSubmit = function (
    this: HTMLFormElement,
    submitter?: HTMLElement | null,
  ) {
    if (!this.noValidate && !submitter?.hasAttribute("formnovalidate")) {
      if (!this.reportValidity()) return;
    }
    this.dispatchEvent(
      new SubmitEvent("submit", {
        bubbles: true,
        cancelable: true,
        submitter: submitter ?? null,
      }),
    );
  };
}

type FormControl = HTMLElement & {
  form: HTMLFormElement | null;
  validity: ValidityState;
  validationMessage: string;
  willValidate: boolean;
  checkValidity: () => boolean;
  reportValidity: () => boolean;
  setCustomValidity: (msg: string) => void;
  formResetCallback: () => void;
  formDisabledCallback: (d: boolean) => void;
  formStateRestoreCallback: (s: unknown) => void;
  updateComplete: Promise<unknown>;
};

interface ControlSpec {
  tag: string;
  validMarkup: string;
  invalidMarkup: string;
  fieldName: string;
  expectedValue: string;
  mutateForReset: (el: FormControl) => Promise<void> | void;
  setupValid?: (el: FormControl) => Promise<void> | void;
}

const CONTROLS: ControlSpec[] = [
  {
    tag: "strata-text-field",
    validMarkup:
      '<strata-text-field name="f" label="F" value="ok" required></strata-text-field>',
    invalidMarkup:
      '<strata-text-field name="f" label="F" required></strata-text-field>',
    fieldName: "f",
    expectedValue: "ok",
    mutateForReset: async (el) => {
      (el as unknown as { value: string }).value = "dirty";
      await el.updateComplete;
    },
  },
  {
    tag: "strata-textarea",
    validMarkup:
      '<strata-textarea name="f" label="F" value="line one&#10;line two" required></strata-textarea>',
    invalidMarkup:
      '<strata-textarea name="f" label="F" required></strata-textarea>',
    fieldName: "f",
    expectedValue: "line one\nline two",
    mutateForReset: async (el) => {
      (el as unknown as { value: string }).value = "dirty";
      await el.updateComplete;
    },
  },
  {
    tag: "strata-search-field",
    validMarkup:
      '<strata-search-field name="f" label="F" value="ok" required></strata-search-field>',
    invalidMarkup:
      '<strata-search-field name="f" label="F" required></strata-search-field>',
    fieldName: "f",
    expectedValue: "ok",
    mutateForReset: async (el) => {
      (el as unknown as { value: string }).value = "dirty";
      await el.updateComplete;
    },
  },
  {
    tag: "strata-number-field",
    validMarkup:
      '<strata-number-field name="f" label="F" value="5" min="1" max="10" required></strata-number-field>',
    invalidMarkup:
      '<strata-number-field name="f" label="F" value="99" min="1" max="10"></strata-number-field>',
    fieldName: "f",
    expectedValue: "5",
    mutateForReset: async (el) => {
      (el as unknown as { value: number }).value = 9;
      await el.updateComplete;
    },
  },
  {
    tag: "strata-date-field",
    validMarkup:
      '<strata-date-field name="f" label="F" value="2026-05-01" required></strata-date-field>',
    invalidMarkup:
      '<strata-date-field name="f" label="F" required></strata-date-field>',
    fieldName: "f",
    expectedValue: "2026-05-01",
    mutateForReset: async (el) => {
      (el as unknown as { value: string }).value = "2026-12-31";
      await el.updateComplete;
    },
  },
  {
    tag: "strata-select",
    validMarkup:
      '<strata-select name="f" label="F" value="a" options="a|b" required></strata-select>',
    invalidMarkup:
      '<strata-select name="f" label="F" required><option value="">Choose</option><option value="a">A</option></strata-select>',
    fieldName: "f",
    expectedValue: "a",
    mutateForReset: async (el) => {
      (el as unknown as { value: string }).value = "b";
      await el.updateComplete;
    },
  },
  {
    tag: "strata-checkbox",
    validMarkup:
      '<strata-checkbox name="f" label="F" value="ok" checked required></strata-checkbox>',
    invalidMarkup:
      '<strata-checkbox name="f" label="F" required></strata-checkbox>',
    fieldName: "f",
    expectedValue: "ok",
    mutateForReset: async (el) => {
      (el as unknown as { checked: boolean }).checked = false;
      await el.updateComplete;
    },
  },
  {
    tag: "strata-radio",
    validMarkup:
      '<strata-radio name="f" label="F" value="ok" checked required></strata-radio>',
    invalidMarkup:
      '<strata-radio name="f" label="F" value="ok" required></strata-radio>',
    fieldName: "f",
    expectedValue: "ok",
    mutateForReset: async (el) => {
      (el as unknown as { checked: boolean }).checked = false;
      await el.updateComplete;
    },
  },
  {
    tag: "strata-radio-group",
    validMarkup:
      '<strata-radio-group name="f" label="F" required><strata-radio label="Ok" value="ok" checked></strata-radio><strata-radio label="No" value="no"></strata-radio></strata-radio-group>',
    invalidMarkup:
      '<strata-radio-group name="f" label="F" required><strata-radio label="Ok" value="ok"></strata-radio></strata-radio-group>',
    fieldName: "f",
    expectedValue: "ok",
    mutateForReset: async (el) => {
      (el as unknown as { value: string }).value = "no";
      await el.updateComplete;
    },
  },
  {
    tag: "strata-switch",
    validMarkup:
      '<strata-switch name="f" label="F" value="ok" checked required></strata-switch>',
    invalidMarkup:
      '<strata-switch name="f" label="F" required></strata-switch>',
    fieldName: "f",
    expectedValue: "ok",
    mutateForReset: async (el) => {
      (el as unknown as { checked: boolean }).checked = false;
      await el.updateComplete;
    },
  },
  {
    tag: "strata-slider",
    validMarkup:
      '<strata-slider name="f" label="F" value="30" min="0" max="100"></strata-slider>',
    invalidMarkup:
      '<strata-slider name="f" label="F" value="150" min="0" max="100"></strata-slider>',
    fieldName: "f",
    expectedValue: "30",
    mutateForReset: async (el) => {
      (el as unknown as { value: number }).value = 80;
      await el.updateComplete;
    },
  },
  {
    tag: "strata-file-upload",
    validMarkup:
      '<strata-file-upload name="f" label="F" required></strata-file-upload>',
    invalidMarkup:
      '<strata-file-upload name="f" label="F" required></strata-file-upload>',
    fieldName: "f",
    expectedValue: "note.txt",
    setupValid: async (el) => {
      const input = el.shadowRoot?.querySelector("input") as HTMLInputElement;
      const file = new File(["hi"], "note.txt", { type: "text/plain" });
      Object.defineProperty(input, "files", {
        value: [file],
        configurable: true,
      });
      input.dispatchEvent(new Event("change", { bubbles: true }));
      await el.updateComplete;
    },
    mutateForReset: () => {},
  },
];

beforeAll(() => {
  installPolyfill();
});

afterEach(() => {
  document.body.innerHTML = "";
});

async function mountForm(markup: string): Promise<HTMLFormElement> {
  document.body.innerHTML = `<form>${markup}</form>`;
  const form = document.body.firstElementChild as HTMLFormElement;
  await Promise.all(
    Array.from(form.querySelectorAll("*")).map(
      (el) =>
        (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete,
    ),
  );
  return form;
}

describe("STRATA cross-cutting form association contract", () => {
  it.each(CONTROLS)(
    "$tag implements formAssociated, FormData, reset, disabled, and validation error UI",
    async (spec) => {
      const form = await mountForm(spec.validMarkup);
      const control = form.querySelector(spec.tag) as FormControl;

      expect(
        (control.constructor as unknown as { formAssociated?: boolean })
          .formAssociated,
      ).toBe(true);
      expect(control.form).toBe(form);
      expect(typeof control.checkValidity).toBe("function");
      expect(typeof control.reportValidity).toBe("function");
      expect(typeof control.setCustomValidity).toBe("function");
      expect(typeof control.formResetCallback).toBe("function");
      expect(typeof control.formDisabledCallback).toBe("function");
      expect(typeof control.formStateRestoreCallback).toBe("function");

      if (spec.setupValid) await spec.setupValid(control);

      const entry = new FormData(form).get(spec.fieldName);
      if (entry instanceof File) {
        expect(entry.name).toBe(spec.expectedValue);
      } else {
        expect(entry).toBe(spec.expectedValue);
      }
      expect(control.checkValidity()).toBe(true);

      await spec.mutateForReset(control);
      form.reset();
      await control.updateComplete;
      const afterReset = new FormData(form).get(spec.fieldName);
      if (spec.tag === "strata-file-upload") {
        expect(afterReset).toBeNull();
      } else {
        expect(afterReset).toBe(spec.expectedValue);
      }

      control.setAttribute("disabled", "");
      await control.updateComplete;
      expect(new FormData(form).get(spec.fieldName)).toBeNull();
      expect(control.checkValidity()).toBe(true);

      const invalidForm = await mountForm(spec.invalidMarkup);
      const invalidControl = invalidForm.querySelector(spec.tag) as FormControl;
      expect(invalidControl.reportValidity()).toBe(false);
      await invalidControl.updateComplete;
      expect(invalidControl.validity.valid).toBe(false);
      const alert = invalidControl.shadowRoot?.querySelector('[role="alert"]');
      expect(alert).toBeTruthy();
      expect(alert?.textContent?.trim().length).toBeGreaterThan(0);
    },
  );

  it("strata-button submit/reset/button contract integrates with associated form", async () => {
    const form = await mountForm(`
      <strata-text-field name="title" label="Title" required></strata-text-field>
      <strata-button type="submit" label="Save" name="action" value="save"></strata-button>
      <strata-button type="reset" label="Reset"></strata-button>
      <strata-button type="button" label="Ping"></strata-button>
    `);
    const tf = form.querySelector("strata-text-field") as FormControl & {
      value: string;
    };
    const [submitBtn, resetBtn, plainBtn] = Array.from(
      form.querySelectorAll("strata-button"),
    );

    expect(
      (submitBtn.constructor as unknown as { formAssociated?: boolean })
        .formAssociated,
    ).toBe(true);

    const onSubmit = vi.fn((e: Event) => e.preventDefault());
    form.addEventListener("submit", onSubmit);

    // Clicking type=button does not submit
    plainBtn.click();
    expect(onSubmit).not.toHaveBeenCalled();

    // Clicking submit while required field is empty blocks submit and reports validity
    submitBtn.click();
    await tf.updateComplete;
    expect(onSubmit).not.toHaveBeenCalled();
    expect(tf.shadowRoot?.querySelector('[role="alert"]')).toBeTruthy();

    // Filling field and submitting dispatches once with submitter
    tf.value = "MamayaWiki";
    await tf.updateComplete;
    submitBtn.click();
    expect(onSubmit).toHaveBeenCalledTimes(1);

    // Clicking reset clears field
    resetBtn.click();
    await tf.updateComplete;
    expect(tf.value).toBe("");
  });
});
