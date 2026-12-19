const sheets = new Map<string, CSSStyleSheet>();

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
  try {
    let sheet = sheets.get(key);
    if (!sheet) {
      sheet = new CSSStyleSheet();
      sheet.replaceSync(css);
      sheets.set(key, sheet);
    }
    if (!document.adoptedStyleSheets.includes(sheet)) {
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    }
  } catch {
    // Environments without constructable stylesheet support render unstyled.
  }
}
