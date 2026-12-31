const sheets = new Map<string, CSSStyleSheet>();

function sheetFor(css: string, key: string): CSSStyleSheet | null {
  if (typeof CSSStyleSheet !== "function") return null;
  try {
    let sheet = sheets.get(key);
    if (!sheet) {
      sheet = new CSSStyleSheet();
      sheet.replaceSync(css);
      sheets.set(key, sheet);
    }
    return sheet;
  } catch {
    return null;
  }
}

/**
 * Light-DOM Strata elements cannot use shadow `static styles`; their CSS is
 * normally shipped globally via components.css. Opt-in Extras elements keep
 * their styles out of the core stylesheet, so they adopt their own
 * constructable stylesheet on the document instead — CSP-safe (no inline
 * <style> or style attributes) and loaded only when the element module is
 * imported.
 */
export function adoptLightDomStyles(css: string, key: string): void {
  if (
    typeof document === "undefined" ||
    typeof CSSStyleSheet !== "function" ||
    !document.adoptedStyleSheets
  ) {
    return;
  }
  const sheet = sheetFor(css, key);
  if (sheet && !document.adoptedStyleSheets.includes(sheet)) {
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  }
}

/**
 * Light-DOM elements composed inside another component's shadow root cannot
 * see the global components.css rules — shadow trees only inherit custom
 * properties, not document stylesheets. Adopt the same constructable sheet
 * onto the containing shadow root so the element keeps its official styling
 * wherever it is composed. No-op outside shadow roots (components.css
 * already covers the document) or without constructable stylesheet support.
 */
export function adoptLightDomStylesInShadow(
  node: Node,
  css: string,
  key: string,
): void {
  if (typeof ShadowRoot === "undefined") return;
  const root = node.getRootNode();
  if (!(root instanceof ShadowRoot) || !root.adoptedStyleSheets) return;
  const sheet = sheetFor(css, key);
  if (sheet && !root.adoptedStyleSheets.includes(sheet)) {
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  }
}
