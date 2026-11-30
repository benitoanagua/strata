export interface SlideshowChangeDetail { index: number; total: number; source: "next" | "previous" | "dot" | "keyboard"; }
export type SlideshowChangeEvent = CustomEvent<SlideshowChangeDetail>;
declare global { interface HTMLElementEventMap { "strata-slideshow-change": SlideshowChangeEvent; } }
