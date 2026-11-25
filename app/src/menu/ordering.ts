import { FOOD_TYPES, type DishOrderFields, type Filter } from './types'

export function matchesFilter(dish: DishOrderFields, filter: Filter): boolean {
  if (filter === 'all') return true
  if (filter === 'recommended' || filter === 'spicy' || filter === 'vegetarian') {
    return dish.tags.includes(filter)
  }
  return dish.foodType === filter
}

/** Menu order: food type (Fried Rice → Stir Fry), then the developer-set order within the group. */
export function compareMenuOrder(a: DishOrderFields, b: DishOrderFields): number {
  return (
    FOOD_TYPES.indexOf(a.foodType) - FOOD_TYPES.indexOf(b.foodType) ||
    a.order - b.order ||
    a.id.localeCompare(b.id)
  )
}

/**
 * Dishes shown for a filter, in menu order, with sold-out dishes moved to the end
 * (keeping menu order among themselves).
 */
export function dishesForFilter<T extends DishOrderFields>(
  dishes: readonly T[],
  filter: Filter,
  soldOut: ReadonlySet<string>,
): T[] {
  const sorted = dishes.filter((d) => matchesFilter(d, filter)).sort(compareMenuOrder)
  return [...sorted.filter((d) => !soldOut.has(d.id)), ...sorted.filter((d) => soldOut.has(d.id))]
}

/** Heading count, e.g. "Recommended (5)". Includes sold-out dishes. */
export function filterCount(dishes: readonly DishOrderFields[], filter: Filter): number {
  return dishes.filter((d) => matchesFilter(d, filter)).length
}
