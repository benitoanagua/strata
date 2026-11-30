export type CarouselGap = "none" | "small" | "medium" | "large";
export interface CarouselChangeDetail { index: number; total: number; visible: number; source: "next" | "previous" | "scroll" | "dot"; }
export type CarouselChangeEvent = CustomEvent<CarouselChangeDetail>;
declare global { interface HTMLElementEventMap { "strata-carousel-change": CarouselChangeEvent; } }
