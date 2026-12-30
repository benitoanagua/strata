/**
 * Opt-in Extras entrypoint: registers `strata-card` (plus its Badge and
 * Button dependencies, used by Card's default preview and slotHtml).
 * Import as `@strata-design-system/components/extras/card`.
 */
import "../ssr-dom.js";
import "../elements/Card/Card.js";
import "../elements/Badge/Badge.js";
import "../elements/Button/Button.js";

export { StrataCard } from "../elements/Card/Card.js";
export { StrataBadge } from "../elements/Badge/Badge.js";
export { StrataButton } from "../elements/Button/Button.js";
