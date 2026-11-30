export type CarouselGap = "0" | "small" | "medium" | "large";

export type CarouselChangeSource =
  | "next"
  | "previous"
  | "scroll"
  | "dot"
  | "refresh";

export interface CarouselChangeDetail {
  index: number;
  total: number;
  visible: number;
  source: CarouselChangeSource;
}

export type CarouselChangeEvent = CustomEvent<CarouselChangeDetail>;

declare global {
  interface HTMLElementEventMap {
    "strata-carousel-change": CarouselChangeEvent;
  }
}
