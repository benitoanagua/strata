import { strataLangFor, strataT } from "./i18n.js";

/**
 * STRATA dirty-guard (STR-REQ-12 / MamayaWiki feedback).
 *
 * Opt-in per form via the `data-strata-dirty-guard` attribute (or the
 * `strata-dirty-guard` boolean attribute). Once `strata.js` loads, a delegated
 * listener marks the form `data-dirty="1"` on the first user edit
 * (`strata-input`/`strata-change` from STRATA controls, plus native
 * `input`/`change` for plain controls), arms `beforeunload` only while dirty,
 * and clears the state on `submit` and `reset`.
 *
 * - No state is persisted in the browser.
 * - `formnovalidate` submitters still count as submits (state clears).
 * - The `beforeunload` prompt text is the browser's; the i18n key
 *   `guard.unsavedChanges` is exposed for hosts that want to mirror it.
 */

const DIRTY_ATTR = "data-strata-dirty-guard";
const DIRTY_FLAG = "data-dirty";

function isGuarded(form: HTMLFormElement): boolean {
  return (
    form.hasAttribute(DIRTY_ATTR) ||
    form.hasAttribute("strata-dirty-guard") ||
    form.dataset.dirtyGuard === "1" ||
    form.dataset.dirtyGuard === "true"
  );
}

function markDirty(form: HTMLFormElement) {
  if (form.getAttribute(DIRTY_FLAG) === "1") return;
  form.setAttribute(DIRTY_FLAG, "1");
  window.addEventListener("beforeunload", onBeforeUnload);
}

function clearDirty(form: HTMLFormElement) {
  if (form.getAttribute(DIRTY_FLAG) !== "1") return;
  form.removeAttribute(DIRTY_FLAG);
  // Only remove the listener when no other guarded form is still dirty.
  if (!document.querySelector(`form[${DIRTY_FLAG}="1"]`)) {
    window.removeEventListener("beforeunload", onBeforeUnload);
  }
}

function onBeforeUnload(event: BeforeUnloadEvent) {
  event.preventDefault();
  // Legacy browsers require returnValue to be set.
  event.returnValue = "";
}

function onInputOrChange(event: Event) {
  const target = event.target as HTMLElement | null;
  const form = target instanceof Element ? target.closest("form") : null;
  if (form instanceof HTMLFormElement && isGuarded(form)) markDirty(form);
}

function onSubmit(event: Event) {
  const form = event.target;
  if (form instanceof HTMLFormElement && isGuarded(form)) clearDirty(form);
}

function onReset(event: Event) {
  const form = event.target;
  if (form instanceof HTMLFormElement && isGuarded(form)) {
    // A canceled reset leaves the form unchanged, so keep the dirty flag.
    if (event.defaultPrevented) return;
    // reset fires before the form resets; clear on the next microtask so the
    // cleared state reflects the restored values.
    queueMicrotask(() => clearDirty(form));
  }
}

/** Install the delegated dirty-guard listeners. Idempotent. */
export function installStrataDirtyGuard(): void {
  if (typeof document === "undefined") return;
  document.addEventListener("strata-input", onInputOrChange, true);
  document.addEventListener("strata-change", onInputOrChange, true);
  document.addEventListener("input", onInputOrChange, true);
  document.addEventListener("change", onInputOrChange, true);
  document.addEventListener("submit", onSubmit, true);
  document.addEventListener("reset", onReset, true);
}

/** Localized confirmation text hosts can mirror (browser owns the dialog). */
export function strataDirtyGuardMessage(el?: Element | null): string {
  return strataT("guard.unsavedChanges", strataLangFor(el));
}

installStrataDirtyGuard();
