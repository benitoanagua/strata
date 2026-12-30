/**
 * Opt-in Extras entrypoint: registers `strata-gallery` only.
 * Import as `@strata-design-system/components/extras/gallery`.
 */
import "../ssr-dom.js";
import "iconify-icon";
import "../iconify.js";
import "../elements/Gallery/Gallery.js";

export { StrataGallery } from "../elements/Gallery/Gallery.js";
