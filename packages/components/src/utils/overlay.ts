/** Shared accessibility and document-lock primitives for modal overlays. */

const bodyLocks = new WeakMap<
  Document,
  { count: number; previousOverflow: string }
>();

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
export function captureActiveElement(
  doc: Document = document,
): HTMLElement | null {
  return doc.activeElement instanceof HTMLElement ? doc.activeElement : null;
}

/** Restore focus only when the original element is still connected. */
export function restoreActiveElement(element: HTMLElement | null): void {
  if (element?.isConnected) element.focus();
}

const FOCUSABLE_SELECTOR =
  'strata-close-button, a[href], area[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), iframe, object, embed, [contenteditable="true"], [tabindex]:not([tabindex="-1"])';

/** Return visible, enabled focus targets within an overlay, including slotted content. */
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const elements: HTMLElement[] = [];
  const visit = (parent: Element) => {
    for (const child of Array.from(parent.children)) {
      if (child.localName === "slot") {
        const slot = child as HTMLSlotElement;
        const assigned = slot.assignedElements({ flatten: true });
        for (const element of assigned.length
          ? assigned
          : Array.from(slot.children)) {
          if (element instanceof HTMLElement) {
            if (element.matches(FOCUSABLE_SELECTOR)) elements.push(element);
            visit(element);
          }
        }
        continue;
      }
      if (child instanceof HTMLElement) {
        if (child.matches(FOCUSABLE_SELECTOR)) elements.push(child);
        visit(child);
      }
    }
  };
  visit(container);
  return elements.filter(
    (element) =>
      element.getAttribute("aria-hidden") !== "true" &&
      !element.closest("[inert]") &&
      !element.closest('[aria-hidden="true"]') &&
      element.getClientRects().length > 0,
  );
}

/** Keep Tab navigation inside a modal surface. */
export function trapTabKey(
  event: KeyboardEvent,
  container: HTMLElement,
  wrapOutside = false,
): void {
  if (event.key !== "Tab") return;
  const items = getFocusableElements(container);
  if (!items.length) {
    event.preventDefault();
    container.focus();
    return;
  }
  const first = items[0];
  const last = items[items.length - 1];
  const root = container.getRootNode();
  const active =
    root instanceof ShadowRoot
      ? root.activeElement
      : container.ownerDocument.activeElement;
  if (
    event.shiftKey &&
    (active === first || (wrapOutside && !container.contains(active)))
  ) {
    event.preventDefault();
    last.focus();
  } else if (
    !event.shiftKey &&
    (active === last || (wrapOutside && !container.contains(active)))
  ) {
    event.preventDefault();
    first.focus();
  }
}

/**
 * Stack of currently open overlay hosts (drawers, dialogs). Global key
 * handling (e.g. Escape) should only be answered by the topmost overlay so
 * nested overlays never all close on the same key press.
 */
const overlayStack: HTMLElement[] = [];

/** Register an overlay as open; no-op if it is already registered. */
export function pushOverlay(host: HTMLElement): void {
  if (!overlayStack.includes(host)) overlayStack.push(host);
}

/** Unregister an overlay (closed or disconnected). */
export function removeOverlay(host: HTMLElement): void {
  const index = overlayStack.indexOf(host);
  if (index !== -1) overlayStack.splice(index, 1);
}

/** True when `host` is the topmost open overlay. */
export function isTopOverlay(host: HTMLElement): boolean {
  return overlayStack[overlayStack.length - 1] === host;
}

/**
 * Longest computed transition or animation duration (in ms) across `elements`.
 * Used to size the fallback timer that settles an overlay's exit motion when
 * no `transitionend`/`animationend` arrives (reduced motion resolves to 0).
 */
export function readMotionDurationMs(
  elements: Iterable<Element>,
  kind: "transition" | "animation" = "transition",
): number {
  const property =
    kind === "animation" ? "animationDuration" : "transitionDuration";
  let max = 0;
  for (const element of elements) {
    for (const part of getComputedStyle(element)[property].split(",")) {
      const value = parseFloat(part);
      if (!Number.isFinite(value)) continue;
      max = Math.max(max, part.trim().endsWith("ms") ? value : value * 1000);
    }
  }
  return max;
}
