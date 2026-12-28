export type CardVariant =
  "outlined" | "subtle" | "elevated" | "plain" | "accent";
export type CardSize = "compact" | "regular" | "comfortable";
export type CardOrientation =
  "vertical" | "horizontal" | "horizontal-reverse" | "media-bottom";
export type CardHeading = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Recommended heading level for a title rendered inside the `header` slot.
 * The component does not render a title itself — the consumer owns the
 * markup inside each region — but this value documents the heading level
 * that pairs best with the chosen `size`.
 */
export interface CardProps {
  variant: CardVariant;
  size: CardSize;
  orientation: CardOrientation;
  heading: CardHeading;
  url: string;
  /** Fixed media aspect ratio (`"16/9"`, `"1/1"`, …); empty keeps intrinsic. */
  mediaRatio: string;
}
