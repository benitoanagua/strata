/** Shared accessibility and document-lock primitives for modal overlays. */

const bodyLocks = new WeakMap<Document, { count: number; previousOverflow: string }>();

/** Acquire a reference-counted body scroll lock; release it when the overlay closes. */
export function lockBodyScroll(doc: Document = document): () => void {
  const current = bodyLocks.get(doc);
  if (current) current.count += 1;
  else {
    bodyLocks.set(doc, { count: 1, previousOverflow: doc.body.style.overflow });
    doc.body.style.overflow = "hidden";
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const lock = bodyLocks.get(doc);
    if (!lock) return;
    lock.count -= 1;
    if (lock.count === 0) {
      doc.body.style.overflow = lock.previousOverflow;
      bodyLocks.delete(doc);
    }
  };
}

/** Capture the currently focused element so an overlay can restore focus. */
export function captureActiveElement(doc: Document = document): HTMLElement | null {
  return doc.activeElement instanceof HTMLElement ? doc.activeElement : null;
}

/** Restore focus only when the original element is still connected. */
export function restoreActiveElement(element: HTMLElement | null): void {
  if (element?.isConnected) element.focus();
}

const FOCUSABLE_SELECTOR =
  "strata-close-button, a[href], area[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, object, embed, [contenteditable=\"true\"], [tabindex]:not([tabindex=\"-1\"])";

/** Return visible, enabled focus targets within an overlay. */
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) =>
      element.getAttribute("aria-hidden") !== "true" &&
      !element.hasAttribute("inert") &&
      element.getClientRects().length > 0,
  );
}

/** Keep Tab navigation inside a modal surface. */
export function trapTabKey(event: KeyboardEvent, container: HTMLElement, wrapOutside = false): void {
  if (event.key !== "Tab") return;
  const items = getFocusableElements(container);
  if (!items.length) {
    event.preventDefault();
    container.focus();
    return;
  }
  const first = items[0];
  const last = items[items.length - 1];
  const active = container.ownerDocument.activeElement;
  if (event.shiftKey && (active === first || (wrapOutside && !container.contains(active)))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (active === last || (wrapOutside && !container.contains(active)))) {
    event.preventDefault();
    first.focus();
  }
}
