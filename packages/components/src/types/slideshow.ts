export type SlideshowNavigation = "none" | "dots" | "arrows-dots";
export type SlideshowTransition = "none" | "fade" | "slide";
export type SlideshowFit = "cover" | "contain";
export type SlideshowAlignment = "bottom-left" | "center";
export type SlideshowImageTreatment = "monochrome" | "original";

export type SlideshowChangeSource =
  "next" | "previous" | "dot" | "keyboard" | "swipe" | "autoplay" | "refresh";

export interface SlideshowChangeDetail {
  index: number;
  total: number;
  source: SlideshowChangeSource;
}

export type SlideshowChangeEvent = CustomEvent<SlideshowChangeDetail>;

declare global {
  interface HTMLElementEventMap {
    "strata-slideshow-change": SlideshowChangeEvent;
  }
}
