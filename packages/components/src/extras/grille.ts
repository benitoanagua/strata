/**
 * Opt-in Extras entrypoint: registers `strata-grille` and
 * `strata-grille-item` only.
 * Import as `@strata-design-system/components/extras/grille`.
 */
import "../ssr-dom.js";
import "../elements/Grille/Grille.js";
import "../elements/Grille/GrilleItem.js";

export { StrataGrille } from "../elements/Grille/Grille.js";
export { StrataGrilleItem } from "../elements/Grille/GrilleItem.js";
