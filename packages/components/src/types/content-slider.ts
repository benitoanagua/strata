export interface ContentSliderChangeDetail { index: number; total: number; visible: number; source: "next" | "previous" | "scroll" | "dot"; }
export type ContentSliderChangeEvent = CustomEvent<ContentSliderChangeDetail>;
declare global { interface HTMLElementEventMap { "strata-content-slider-change": ContentSliderChangeEvent; } }
