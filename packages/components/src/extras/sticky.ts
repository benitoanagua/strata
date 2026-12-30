/**
 * Opt-in Extras entrypoint: registers `strata-sticky` only.
 * Import as `@strata-design-system/components/extras/sticky`.
 */
import "../ssr-dom.js";
import "../elements/Sticky/Sticky.js";

export { StrataSticky } from "../elements/Sticky/Sticky.js";
export type { StickyChangeDetail, StickyChangeEvent } from "../types/sticky.js";
