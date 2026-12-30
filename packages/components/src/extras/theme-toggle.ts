/**
 * Opt-in Extras entrypoint: registers `strata-theme-toggle` only.
 * Import as `@strata-design-system/components/extras/theme-toggle`.
 */
import "../ssr-dom.js";
import "iconify-icon";
import "../iconify.js";
import "../elements/ThemeToggle/ThemeToggle.js";

export { StrataThemeToggle } from "../elements/ThemeToggle/ThemeToggle.js";
