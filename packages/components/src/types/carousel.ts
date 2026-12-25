export type CarouselGap = "0" | "small" | "medium" | "large";

export type CarouselNavigation = "none" | "arrows" | "dots" | "arrows-dots";

export type CarouselChangeSource =
  "next" | "previous" | "scroll" | "dot" | "arrows" | "refresh" | "autoplay";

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
