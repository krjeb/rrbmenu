/*
 * How the dish cards fill the space beside the sidebar (design v1.3): one column of
 * wide cards. All sizes are design px. Cards are drawn at their Figma size and the
 * whole list is zoomed to fit, so photos, text and gaps keep their proportions at any
 * sidebar width.
 */

/** Card width, height and gap in the 1366×1024 design. */
export const CARD_WIDTH = 890;
export const CARD_HEIGHT = 223;
export const ROW_GAP = 37;

/** Margin on each side of the cards, as a share of the space beside the sidebar. */
export const SIDE_MARGIN_SHARE = 0.08;

export interface GridLayout {
  /** Zoom applied to the list. */
  scale: number;
  /** Space on each side of the list. */
  margin: number;
}

/** Lays out the list to fill `width`, with equal margins on both sides. */
export function gridLayout(width: number): GridLayout {
  const margin = width * SIDE_MARGIN_SHARE;
  return { scale: (width - 2 * margin) / CARD_WIDTH, margin };
}
