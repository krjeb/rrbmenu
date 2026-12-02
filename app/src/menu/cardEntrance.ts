/** Cards rise in one after another when a category opens, and as the doors open on a new visit. */
export const ENTRANCE_MAX_CARDS = 4;
export const ENTRANCE_STEP_MS = 70;
export const ENTRANCE_MS = 600;
export const ENTRANCE_SHIFT_PX = 48;
/** Opacity each card starts from (0 = invisible, 1 = fully visible). */
export const ENTRANCE_START_OPACITY = 0.75;

/** Start delay of each card that animates; cards further down just appear (they are off screen). */
export function entranceDelays(cardCount: number): number[] {
  const n = Math.min(cardCount, ENTRANCE_MAX_CARDS);
  return Array.from({ length: n }, (_, i) => i * ENTRANCE_STEP_MS);
}
