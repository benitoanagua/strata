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

/**
 * Deepest focused element, piercing nested shadow roots. `document.activeElement`
 * only reports the outermost host, so restoring focus from it would drop the
 * user on the host instead of the actual control (e.g. a button inside a
 * `strata-select` shadow root).
 */
export function deepActiveElement(
  doc: Document = document,
): HTMLElement | null {
  let active: HTMLElement | null =
    doc.activeElement instanceof HTMLElement ? doc.activeElement : null;
  while (active?.shadowRoot) {
    const inner = active.shadowRoot.activeElement;
    if (!(inner instanceof HTMLElement)) break;
    active = inner;
  }
  return active;
}

/** Capture the currently focused element so an overlay can restore focus. */
export function captureActiveElement(
  doc: Document = document,
): HTMLElement | null {
  return deepActiveElement(doc);
}

/**
 * Composed-tree containment: `Node.contains` does not cross shadow boundaries,
 * so an element focused inside a descendant's shadow root would look "outside"
 * the overlay even though it is part of it.
 */
export function composedContains(ancestor: Node, node: Node | null): boolean {
  let current: Node | null = node;
  while (current) {
    if (current === ancestor) return true;
    if (current instanceof ShadowRoot) {
      current = current.host;
      continue;
    }
    // Slotted nodes keep their light-DOM parent; the flat-tree parent is the
    // <slot> they are assigned to, which lives inside the shadow tree.
    if (current instanceof Element && current.assignedSlot) {
      current = current.assignedSlot;
      continue;
    }
    current = current.parentNode;
  }
  return false;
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
  const visit = (parent: Element | ShadowRoot) => {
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
        // Pierce open shadow roots so focusables rendered inside custom
        // elements (strata-button, strata-close-button internals, …) take
        // part in the trap's first/last boundary detection.
        if (child.shadowRoot) visit(child.shadowRoot);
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
  const doc = container.ownerDocument;
  // Deepest focused node plus composed containment: focus may sit inside a
  // nested shadow root (slotted custom elements, portaled controls), where
  // `activeElement === first` and `container.contains(active)` both fail.
  const active = deepActiveElement(doc);
  const isOrWithin = (el: HTMLElement) =>
    active === el || composedContains(el, active);
  const inside = composedContains(container, active);
  if (event.shiftKey && (isOrWithin(first) || (wrapOutside && !inside))) {
    event.preventDefault();
    last.focus();
  } else if (
    !event.shiftKey &&
    (isOrWithin(last) || (wrapOutside && !inside))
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
