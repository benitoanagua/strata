import type { CardHeading } from "./card.js";

export type TileAlign = "start" | "center" | "end";
export type TilePosition = "top" | "center" | "bottom";

/** Aspect ratio applied to a tile's background or feature media. */
export type CardAspectRatio = "monitor" | "square" | "video";

export interface TileProps {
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
  align?: TileAlign;
  position?: TilePosition;
}
