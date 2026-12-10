/**
 * STRATA media profile (ADR-0002). Registers only media-profile elements;
 * the root entry point (@strata-design-system/components) remains the
 * backwards-compatible full bundle.
 */
import "@strata-design-system/tokens/styles.css";
import "./iconify.js";
import { registerStrataIcons } from "./iconify.js";
import "./main.css";
import "./dirty-guard.js";

registerStrataIcons();

export { StrataCarousel } from "./elements/Carousel/Carousel.js";
export { StrataGrille } from "./elements/Grille/Grille.js";
export { StrataSlideshow } from "./elements/Slideshow/Slideshow.js";
export { StrataQuote } from "./elements/Quote/Quote.js";
export { StrataTicker } from "./elements/Ticker/Ticker.js";
export { StrataRankedList } from "./elements/RankedList/RankedList.js";
export { StrataGallery } from "./elements/Gallery/Gallery.js";

export const STRATA_MEDIA_TAGS = [
  "strata-carousel",
  "strata-grille",
  "strata-slideshow",
  "strata-quote",
  "strata-ticker",
  "strata-ranked-list",
  "strata-gallery",
] as const;

export type {
  StrataComponentName,
  StrataProfile,
} from "./elements/ComponentCatalog.js";
export {
  STRATA_COMPONENT_CATALOG,
  STRATA_COMPONENT_PROFILES,
  strataComponentsForProfile,
} from "./elements/ComponentCatalog.js";

export { addCollection, addIcon, registerStrataIcons } from "./iconify.js";
export {
  installStrataDirtyGuard,
  strataDirtyGuardMessage,
} from "./dirty-guard.js";
export type { StrataIconName } from "./types/iconify.js";
