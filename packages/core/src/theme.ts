export type StrataTheme = "light" | "dark" | "auto";

/** Max-Age for the strata-theme cookie: 1 year in seconds. */
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
const COOKIE_NAME = "strata-theme";

/**
 * Write `strata-theme` cookie so server-side Razor can read it on the next
 * request and set `data-theme` on `<html>` before first paint — eliminating
 * FOUC without an inline `<script>`.
 *
 * Cookie attributes: SameSite=Lax; Path=/; Max-Age=1year
 * `Secure` is intentionally omitted so it works on HTTP dev servers; if the
 * host enforces HTTPS the browser will send it regardless.
 *
 * "auto" deletes the cookie so the server omits `data-theme` and lets the
 * browser's `prefers-color-scheme` media query take over.
 */
function writeCookie(theme: StrataTheme): void {
  if (typeof document === "undefined") return;
  if (theme === "auto") {
    document.cookie = `${COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
  } else {
    document.cookie = `${COOKIE_NAME}=${theme}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax`;
  }
}

/** Read the strata-theme cookie value, or null if absent. */
function readCookie(): "light" | "dark" | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE_NAME}=`));
  if (!match) return null;
  const val = match.slice(COOKIE_NAME.length + 1);
  return val === "dark" ? "dark" : val === "light" ? "light" : null;
}

/** Safe accessor for localStorage that works in SSR/Node environments. */
function getStorage(): Storage | undefined {
  try {
    return typeof window !== "undefined" ? window.localStorage : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Apply `theme` to `data-theme` on the target element, persist to both the
 * `strata-theme` cookie and `localStorage`, and dispatch `theme-change` on
 * `window`.
 *
 * Pass `"auto"` to remove explicit `data-theme` so `prefers-color-scheme`
 * applies; this also clears the cookie so the server won't set it on the next
 * request.
 */
export function setStrataTheme(
  theme: StrataTheme,
  root: HTMLElement | Document = document,
): void {
  const target = root instanceof Document ? root.documentElement : root;

  if (theme === "auto") {
    target.removeAttribute("data-theme");
    writeCookie("auto");
    try {
      getStorage()?.removeItem(COOKIE_NAME);
    } catch {
      // storage unavailable
    }
  } else {
    target.setAttribute("data-theme", theme);
    writeCookie(theme);
    try {
      getStorage()?.setItem(COOKIE_NAME, theme);
    } catch {
      // storage unavailable
    }
  }

  if (typeof window !== "undefined" && theme !== "auto") {
    window.dispatchEvent(
      new CustomEvent("theme-change", { detail: { theme } }),
    );
  }
}

/**
 * Read the current theme from (in priority order):
 * 1. `data-theme` attribute on the root element (already applied by SSR).
 * 2. The `strata-theme` cookie.
 * 3. `localStorage`.
 * 4. `prefers-color-scheme` media query.
 * Returns "light" as the ultimate fallback.
 */
export function getStrataTheme(
  root: HTMLElement | Document = document,
): "light" | "dark" {
  const target = root instanceof Document ? root.documentElement : root;
  const attr = target.getAttribute("data-theme");
  if (attr === "dark" || attr === "light") return attr;

  const cookie = readCookie();
  if (cookie) return cookie;

  try {
    const ls = getStorage()?.getItem(COOKIE_NAME);
    if (ls === "dark" || ls === "light") return ls;
  } catch {
    // storage unavailable
  }

  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }
  return "light";
}

export { readCookie as _readCookie, writeCookie as _writeCookie };
