export type SlideshowChangeSource =
  | "next"
  | "previous"
  | "dot"
  | "keyboard"
  | "swipe"
  | "autoplay"
  | "refresh";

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
