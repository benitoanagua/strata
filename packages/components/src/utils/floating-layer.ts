/**
 * Floating-layer portal for anchored overlays (select popups, tooltips).
 *
 * `position: fixed` descendants are trapped by any ancestor that establishes
 * a containing block — `transform`, `filter`, `perspective`, `contain` or a
 * composited animation — and can be trapped below sibling stacking contexts.
 * Rendering the overlay at `document.body` level escapes every ancestor box
 * while the component keeps anchoring it to its trigger rect.
 *
 * The layer is a plain `div`, NOT a shadow root: ARIA IDREFs
 * (`aria-controls`, `aria-activedescendant`, `aria-labelledby`) only resolve
 * inside the same DOM tree, so a shadow portal would silently break the
 * combobox contract. Styles are shared through `document.adoptedStyleSheets`
 * (exempt from `style-src`), cached per stylesheet so N components share one
 * constructed sheet. Class names are component-unique, matching how STRATA
 * already ships global styles.
 *
 * The host carries the same `data-theme` scope as the owner element (walking
 * across shadow boundaries), so `[data-theme]` token blocks keep applying
 * inside the portal even when it escapes a `.canvas[data-theme]` preview.
 * Stacking uses the semantic `--strata-z-popover` layer; the host is
 * click-through (`pointer-events: none`) and each overlay re-enables events
 * on its own panel.
 */

import { render, type TemplateResult } from "lit";

interface FloatingLayer {
  host: HTMLElement;
}

const layers = new WeakMap<HTMLElement, FloatingLayer>();
const layerOwners = new WeakMap<HTMLElement, HTMLElement>();
const sheets = new Map<string, CSSStyleSheet>();

function sheetFor(cssText: string): void {
  if (sheets.has(cssText)) return;
  // Constructable stylesheets need CSSStyleSheet + adoptedStyleSheets; older
  // DOMs (jsdom) simply skip styling — behaviour tests don't need pixels.
  if (
    typeof CSSStyleSheet === "undefined" ||
    typeof document === "undefined" ||
    !document.adoptedStyleSheets
  ) {
    sheets.set(cssText, null as unknown as CSSStyleSheet);
    return;
  }
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(cssText);
  sheets.set(cssText, sheet);
  if (!document.adoptedStyleSheets.includes(sheet)) {
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  }
}

/** Nearest `data-theme` scope, crossing shadow roots toward the document. */
function themeScopeOf(owner: Element): string | null {
  let node: Node | null = owner;
  while (node) {
    if (
      node.nodeType === Node.ELEMENT_NODE &&
      (node as Element).hasAttribute("data-theme")
    ) {
      return (node as Element).getAttribute("data-theme");
    }
    node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
  }
  return null;
}

/**
 * Returns the body's floating layer for `owner`, creating it on first use.
 * `cssText` is the component's full stylesheet; identical texts share one
 * cached constructable stylesheet adopted by the document.
 */
export function floatingLayer(
  owner: HTMLElement,
  cssText: string,
): FloatingLayer {
  const existing = layers.get(owner);
  if (existing) return existing;
  if (typeof document === "undefined") {
    throw new Error("floatingLayer requires a DOM");
  }
  sheetFor(cssText);
  const host = document.createElement("div");
  host.setAttribute("data-strata-floating", "");
  const theme = themeScopeOf(owner);
  if (theme) host.setAttribute("data-theme", theme);
  // CSSOM writes: strict CSP blocks inline style attributes.
  host.style.position = "fixed";
  host.style.inset = "0px";
  host.style.pointerEvents = "none";
  host.style.zIndex = "var(--strata-z-popover)";
  document.body.appendChild(host);
  const layer = { host };
  layers.set(owner, layer);
  layerOwners.set(host, owner);
  return layer;
}

/** Renders `template` into the owner's floating layer (creates it lazily). */
export function renderFloating(
  owner: HTMLElement,
  cssText: string,
  template: TemplateResult,
): void {
  render(template, floatingLayer(owner, cssText).host);
}

/** Container element of the owner's floating layer, if it exists. */
export function floatingLayerRoot(owner: HTMLElement): HTMLElement | null {
  return layers.get(owner)?.host ?? null;
}

/** Host element of the owner's floating layer, if it exists. */
export function floatingLayerHost(owner: HTMLElement): HTMLElement | null {
  return layers.get(owner)?.host ?? null;
}

/** Removes the owner's floating layer from the document entirely. */
export function disposeFloating(owner: HTMLElement): void {
  const layer = layers.get(owner);
  if (!layer) return;
  layerOwners.delete(layer.host);
  layer.host.remove();
  layers.delete(owner);
}

/** True when `node` is `ancestor` or sits inside it across shadow boundaries. */
function composedContains(ancestor: Element, node: Element): boolean {
  let current: Node | null = node;
  while (current) {
    if (current === ancestor) return true;
    current =
      current.parentNode ??
      (current.getRootNode() instanceof ShadowRoot
        ? (current.getRootNode() as ShadowRoot).host
        : null);
  }
  return false;
}

/**
 * True when `event`'s composed path crosses a floating layer whose owner is
 * `ancestor` or one of its composed descendants. Outside-dismissal handlers
 * (`pointerdown` on `document`) must treat such events as "inside": the
 * portaled popup never appears in the ancestor's composed path, so without
 * this check clicking a select option inside a panel would dismiss the panel
 * before the click lands.
 */
export function floatingLayerOwnsEvent(
  event: Event,
  ancestor: Element,
): boolean {
  for (const node of event.composedPath()) {
    if (
      !(node instanceof HTMLElement) ||
      !node.hasAttribute("data-strata-floating")
    ) {
      continue;
    }
    const owner = layerOwners.get(node);
    if (owner && composedContains(ancestor, owner)) return true;
  }
  return false;
}
