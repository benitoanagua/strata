export interface StickyChangeDetail {
  active: boolean;
  position: "top" | "bottom";
}
export type StickyChangeEvent = CustomEvent<StickyChangeDetail>;
declare global {
  interface HTMLElementEventMap {
    "strata-sticky-change": StickyChangeEvent;
  }
}
