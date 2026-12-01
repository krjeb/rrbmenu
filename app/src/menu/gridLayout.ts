/*
 * How the dish cards fill the space beside the sidebar. All sizes are design px.
 * Cards are drawn at their Figma size and the whole grid is zoomed to fit, so
 * their photos, text and gaps keep their proportions at any sidebar width.
 */

/** Card width and gaps in the 1366×1024 design. */
export const CARD_WIDTH = 425;
export const COLUMN_GAP = 39;
export const ROW_GAP = 36;

/* The two settings to tweak. The sidebar width is `--sidebar-width` in styles/tokens.css. */

/** Margin on each side of the cards, as a share of the space beside the sidebar. */
export const SIDE_MARGIN_SHARE = 0.06;
/**
 * 3 columns are used only if the cards stay at least this large (1 = design size);
 * otherwise 2. Lower it to get 3 columns sooner, raise it for larger cards.
 */
export const MIN_SCALE_FOR_3_COLUMNS = 0.85;

export interface GridLayout {
  columns: 2 | 3;
  /** Zoom applied to the grid. */
  scale: number;
  /** Space on each side of the grid. */
  margin: number;
}

/** Width of the grid at design size. */
export function gridDesignWidth(columns: number): number {
  return columns * CARD_WIDTH + (columns - 1) * COLUMN_GAP;
}

/** Lays out the grid to fill `width`, with equal margins on both sides. */
export function gridLayout(width: number): GridLayout {
  const margin = width * SIDE_MARGIN_SHARE;
  const scaleFor = (columns: number) =>
    (width - 2 * margin) / gridDesignWidth(columns);
  const columns = scaleFor(3) >= MIN_SCALE_FOR_3_COLUMNS ? 3 : 2;
  return { columns, scale: scaleFor(columns), margin };
}
