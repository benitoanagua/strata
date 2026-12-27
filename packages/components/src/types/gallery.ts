export type GalleryLayout = "masonry" | "mosaic" | "uniform" | "grid";

export type LightboxAnimation = "slide" | "fade" | "scale";

export type GalleryNavigation = "none" | "dots" | "thumbnails";

export type GalleryItemSize = "small" | "medium" | "large";

export interface GalleryChangeDetail {
  index: number;
  total: number;
  source: "open" | "navigate";
}

export type GalleryChangeEvent = CustomEvent<GalleryChangeDetail>;

declare global {
  interface HTMLElementEventMap {
    "strata-gallery-change": GalleryChangeEvent;
  }
}
