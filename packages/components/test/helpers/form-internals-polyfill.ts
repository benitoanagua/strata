/**
 * Test polyfill for HTML Form-Associated Custom Elements (FACE) in jsdom.
 *
 * Limitation (jsdom 26.1.0): jsdom exposes `attachInternals()` only for ARIA
 * reflection; it does not implement `ElementInternals.setFormValue`,
 * `setValidity`, `checkValidity`, `reportValidity`, `validity`,
 * `validationMessage`, `internals.form`, `FormData` collection for
 * `formAssociated` custom elements, `formResetCallback`, `formDisabledCallback`,
 * or `HTMLFormElement.prototype.requestSubmit`.
 *
 * Real browser verification (Chromium/Playwright) is required for native
 * browser FormData, constraint validation UI, and native form submission.
 */
import { createValidityState } from "../../src/utils/formAssociated.js";

interface InternalRecord {
  formValue: File | string | FormData | null;
  formState: File | string | FormData | null;
  validity: ValidityState;
  validationMessage: string;
  anchor?: HTMLElement;
}

const records = new WeakMap<HTMLElement, InternalRecord>();
const internalsToHost = new WeakMap<ElementInternals, HTMLElement>();
let installed = false;

function isFormAssociated(el: Element): el is HTMLElement {
  return Boolean(
    (el.constructor as unknown as { formAssociated?: boolean }).formAssociated,
  );
}

function resolveAssociatedForm(el: HTMLElement): HTMLFormElement | null {
  if (!isFormAssociated(el)) return null;
  const formAttr = el.getAttribute("form");
  if (formAttr && el.isConnected) {
    const target = el.ownerDocument?.getElementById(formAttr);
    if (target instanceof HTMLFormElement) return target;
    return null;
  }
  return el.closest("form");
}

function isElementDisabled(el: HTMLElement): boolean {
  if (el.hasAttribute("disabled")) return true;
  let parent = el.parentElement;
  while (parent) {
    if (
      parent instanceof HTMLFieldSetElement &&
      parent.disabled &&
      !parent.querySelector("legend")?.contains(el)
    ) {
      return true;
    }
    parent = parent.parentElement;
  }
  return false;
}

function associatedElements(form: HTMLFormElement): HTMLElement[] {
  const result: HTMLElement[] = [];
  const seen = new Set<HTMLElement>();
  const doc = form.ownerDocument;
  const candidates: Element[] = [
    ...Array.from(form.querySelectorAll("*")),
    ...(form.id ? Array.from(doc.querySelectorAll(`[form="${form.id}"]`)) : []),
  ];
  for (const el of candidates) {
    if (
      el instanceof HTMLElement &&
      !seen.has(el) &&
      isFormAssociated(el) &&
      resolveAssociatedForm(el) === form
    ) {
      seen.add(el);
      result.push(el);
    }
  }
  return result;
}

function getRecord(el: HTMLElement): InternalRecord {
  let rec = records.get(el);
  if (!rec) {
    rec = {
      formValue: null,
      formState: null,
      validity: createValidityState({}),
      validationMessage: "",
    };
    records.set(el, rec);
  }
  return rec;
}

export function installFormInternalsPolyfill(): void {
  if (installed) return;
  installed = true;

  const origAttachInternals = HTMLElement.prototype.attachInternals;
  const internalsMap = new WeakMap<HTMLElement, ElementInternals>();

  HTMLElement.prototype.attachInternals = function (this: HTMLElement) {
    const existing = internalsMap.get(this);
    if (existing) return existing;
    const internals = origAttachInternals.call(this);
    internalsToHost.set(internals, this);
    internalsMap.set(this, internals);
    getRecord(this);
    return internals;
  };

  const proto = ElementInternals.prototype as unknown as Record<
    string,
    unknown
  >;

  Object.defineProperty(proto, "form", {
    configurable: true,
    get(this: ElementInternals) {
      const host = internalsToHost.get(this);
      return host ? resolveAssociatedForm(host) : null;
    },
  });

  Object.defineProperty(proto, "willValidate", {
    configurable: true,
    get(this: ElementInternals) {
      const host = internalsToHost.get(this);
      return host ? !isElementDisabled(host) : false;
    },
  });

  Object.defineProperty(proto, "validity", {
    configurable: true,
    get(this: ElementInternals) {
      const host = internalsToHost.get(this);
      return host ? getRecord(host).validity : createValidityState({});
    },
  });

  Object.defineProperty(proto, "validationMessage", {
    configurable: true,
    get(this: ElementInternals) {
      const host = internalsToHost.get(this);
      return host ? getRecord(host).validationMessage : "";
    },
  });

  proto.setFormValue = function (
    this: ElementInternals,
    value: File | string | FormData | null,
    state?: File | string | FormData | null,
  ) {
    const host = internalsToHost.get(this);
    if (!host) return;
    const rec = getRecord(host);
    rec.formValue = value;
    rec.formState = state === undefined ? value : state;
  };

  proto.setValidity = function (
    this: ElementInternals,
    flags: Record<string, boolean> = {},
    message = "",
    anchor?: HTMLElement,
  ) {
    const host = internalsToHost.get(this);
    if (!host) return;
    const rec = getRecord(host);
    const validity = createValidityState(flags);
    rec.validity = validity;
    rec.validationMessage = validity.valid ? "" : message;
    rec.anchor = anchor;
  };

  proto.checkValidity = function (this: ElementInternals): boolean {
    const host = internalsToHost.get(this);
    if (!host) return true;
    if (isElementDisabled(host)) return true;
    const rec = getRecord(host);
    if (!rec.validity.valid) {
      host.dispatchEvent(
        new Event("invalid", { bubbles: false, cancelable: true }),
      );
      return false;
    }
    return true;
  };

  proto.reportValidity = function (this: ElementInternals): boolean {
    const host = internalsToHost.get(this);
    if (!host) return true;
    const valid = (this as ElementInternals).checkValidity();
    if (!valid && typeof host.focus === "function") {
      (getRecord(host).anchor ?? host).focus?.();
    }
    return valid;
  };

  const OriginalFormData = globalThis.FormData;
  class PolyfilledFormData extends OriginalFormData {
    constructor(form?: HTMLFormElement, submitter?: HTMLElement | null) {
      super(form);
      if (form) {
        for (const el of associatedElements(form)) {
          if (isElementDisabled(el)) continue;
          const rec = getRecord(el);
          if (rec.formValue instanceof OriginalFormData) {
            for (const [k, v] of rec.formValue.entries()) {
              this.append(k, v);
            }
          } else if (rec.formValue !== null && rec.formValue !== undefined) {
            const name = el.getAttribute("name");
            if (name) this.append(name, rec.formValue);
          }
        }
        if (submitter) {
          const name = submitter.getAttribute("name");
          if (name) {
            this.append(name, submitter.getAttribute("value") ?? "");
          }
        }
      }
    }
  }
  globalThis.FormData = PolyfilledFormData as typeof FormData;

  const origReset = HTMLFormElement.prototype.reset;
  HTMLFormElement.prototype.reset = function (this: HTMLFormElement) {
    origReset.call(this);
    for (const el of associatedElements(this)) {
      const cb = (el as unknown as { formResetCallback?: () => void })
        .formResetCallback;
      if (typeof cb === "function") cb.call(el);
    }
  };

  const origCheckValidity = HTMLFormElement.prototype.checkValidity;
  HTMLFormElement.prototype.checkValidity = function (this: HTMLFormElement) {
    let valid = origCheckValidity.call(this);
    for (const el of associatedElements(this)) {
      if (isElementDisabled(el)) continue;
      const custom = el as unknown as { checkValidity?: () => boolean };
      if (typeof custom.checkValidity === "function") {
        if (!custom.checkValidity()) valid = false;
      }
    }
    return valid;
  };

  const origReportValidity = HTMLFormElement.prototype.reportValidity;
  HTMLFormElement.prototype.reportValidity = function (this: HTMLFormElement) {
    let valid = origReportValidity.call(this);
    for (const el of associatedElements(this)) {
      if (isElementDisabled(el)) continue;
      const custom = el as unknown as { reportValidity?: () => boolean };
      if (typeof custom.reportValidity === "function") {
        if (!custom.reportValidity()) valid = false;
      }
    }
    return valid;
  };

  HTMLFormElement.prototype.requestSubmit = function (
    this: HTMLFormElement,
    submitter?: HTMLElement | null,
  ) {
    if (submitter) {
      const isNativeSubmit =
        (submitter instanceof HTMLButtonElement &&
          submitter.type === "submit") ||
        (submitter instanceof HTMLInputElement &&
          (submitter.type === "submit" || submitter.type === "image"));
      if (!isNativeSubmit) {
        throw new TypeError("The specified element is not a submit button.");
      }
    }

    const skipValidation =
      this.noValidate || Boolean(submitter?.hasAttribute("formnovalidate"));
    if (!skipValidation && !this.reportValidity()) {
      return;
    }

    const submitEvent = new SubmitEvent("submit", {
      bubbles: true,
      cancelable: true,
      submitter: submitter ?? null,
    });
    this.dispatchEvent(submitEvent);
  };
}

export function triggerFormDisabled(el: HTMLElement, disabled: boolean): void {
  const cb = (el as unknown as { formDisabledCallback?: (d: boolean) => void })
    .formDisabledCallback;
  if (typeof cb === "function") cb.call(el, disabled);
}

export function triggerFormStateRestore(
  el: HTMLElement,
  state: File | string | FormData | null,
): void {
  const cb = (
    el as unknown as {
      formStateRestoreCallback?: (
        s: File | string | FormData | null,
        mode: "restore" | "autocomplete",
      ) => void;
    }
  ).formStateRestoreCallback;
  if (typeof cb === "function") cb.call(el, state, "restore");
}
