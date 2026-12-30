/**
 * Opt-in Extras entrypoint: registers `strata-viewer-settings` only.
 * Import as `@strata-design-system/components/extras/viewer-settings`.
 */
import "../ssr-dom.js";
import "iconify-icon";
import "../iconify.js";
import "../elements/ViewerSettings/ViewerSettings.js";

export { StrataViewerSettings } from "../elements/ViewerSettings/ViewerSettings.js";
export type {
  ViewerMotionPreference,
  ViewerSettingsValue,
  ViewerSurfacePreference,
  ViewerThemePreference,
  ViewerViewportPreference,
} from "../types/viewer-settings.js";
