/**
 * Dish popup navigation within the active filter's list.
 * Sold-out dishes can't be opened, so they are skipped; navigation loops.
 */
export interface PopupPosition {
  /** 1-based position among available dishes, for the "3 / 32" counter. */
  index: number
  total: number
}

function availableIds(orderedIds: readonly string[], soldOut: ReadonlySet<string>): string[] {
  return orderedIds.filter((id) => !soldOut.has(id))
}

/** Next (+1) or previous (-1) available dish, looping. Returns the current id if it's the only one. */
export function stepDish(
  orderedIds: readonly string[],
  soldOut: ReadonlySet<string>,
  currentId: string,
  direction: 1 | -1,
): string {
  const ids = availableIds(orderedIds, soldOut)
  const i = ids.indexOf(currentId)
  if (i === -1 || ids.length === 0) return currentId
  return ids[(i + direction + ids.length) % ids.length]
}

export function popupPosition(
  orderedIds: readonly string[],
  soldOut: ReadonlySet<string>,
  currentId: string,
): PopupPosition | null {
  const ids = availableIds(orderedIds, soldOut)
  const i = ids.indexOf(currentId)
  return i === -1 ? null : { index: i + 1, total: ids.length }
}

export function canOpenDish(soldOut: ReadonlySet<string>, id: string): boolean {
  return !soldOut.has(id)
}
