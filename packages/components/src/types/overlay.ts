import type { CardHeading, CardAspectRatio } from "./card.js";

export type OverlayAlign = "start" | "center" | "end";
export type OverlayPosition = "top" | "center" | "bottom";
export type OverlayFill = "full";

export interface OverlayProps {
  title: string;
  url: string;
  feature_image: string;
  /** Alternative text for informative images; empty means decorative. */
  image_alt?: string;
  /** Apply grayscale to the background image without affecting text. */
  monochrome?: boolean;
  tag_name?: string;
  tag_url?: string;
  author_name?: string;
  published_at?: string;
  reading_time?: string;
  aspect_ratio?: CardAspectRatio;
  heading?: CardHeading;
  font_group?: "default" | "supplement" | "sans" | "serif";
  align?: OverlayAlign;
  position?: OverlayPosition;
  fill?: OverlayFill;
}
