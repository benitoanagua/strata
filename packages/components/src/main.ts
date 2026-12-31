import "./ssr-dom.js";
import "@strata-design-system/tokens/styles.css";
import "./iconify.js";
import "./main.css";
import "./dirty-guard.js";
import "./elements/index.js";
import "./elements/Card/Card.js";

export * from "./elements/index.js";
export {
  installStrataDirtyGuard,
  strataDirtyGuardMessage,
} from "./dirty-guard.js";
