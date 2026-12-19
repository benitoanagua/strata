/**
 * Data-only catalog metadata (ADR-0002): component inventory and wiki/media
 * profile classification. Safe to import in non-DOM contexts (Node, SSR,
 * tooling) — it pulls in no Lit element code.
 */
export {
  STRATA_COMPONENT_CATALOG,
  STRATA_COMPONENT_PROFILES,
  strataComponentsForProfile,
} from "./elements/ComponentCatalog.js";
export type {
  StrataComponentName,
  StrataProfile,
} from "./elements/ComponentCatalog.js";
