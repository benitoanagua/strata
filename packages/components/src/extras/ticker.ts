/**
 * Opt-in Extras entrypoint: registers `strata-ticker` only.
 * Import as `@strata-design-system/components/extras/ticker`.
 */
import "../ssr-dom.js";
import "iconify-icon";
import "../iconify.js";
import "../elements/Ticker/Ticker.js";

export { StrataTicker } from "../elements/Ticker/Ticker.js";
