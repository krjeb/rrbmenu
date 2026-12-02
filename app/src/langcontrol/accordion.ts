/** Timing of the language list's accordion. Closing is noticeably faster than opening. */
export const OPEN_ITEM_MS = 140
export const OPEN_STEP_MS = 35
export const CLOSE_ITEM_MS = 110
export const CLOSE_STEP_MS = 25

/**
 * Start delay of each list item (listed top to bottom). Opening starts with the item nearest the
 * button (the bottom one) and works up; closing starts at the top and works down.
 */
export function accordionDelays(count: number, direction: 'open' | 'close'): number[] {
  const step = direction === 'open' ? OPEN_STEP_MS : CLOSE_STEP_MS
  return Array.from({ length: count }, (_, i) => (direction === 'open' ? count - 1 - i : i) * step)
}

/** How long the whole accordion takes, so the list can be removed once it has finished. */
export function accordionDuration(count: number, direction: 'open' | 'close'): number {
  if (count === 0) return 0
  const item = direction === 'open' ? OPEN_ITEM_MS : CLOSE_ITEM_MS
  const step = direction === 'open' ? OPEN_STEP_MS : CLOSE_STEP_MS
  return (count - 1) * step + item
}
