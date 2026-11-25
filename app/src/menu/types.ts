export const FOOD_TYPES = ['fried-rice', 'noodles', 'chow-mein', 'pad-thai', 'stir-fry'] as const
export type FoodType = (typeof FOOD_TYPES)[number]

export const TAGS = [
  'recommended',
  'spicy',
  'vegetarian',
  'beef',
  'chicken',
  'pork',
  'shrimp',
  'tempeh',
] as const
export type Tag = (typeof TAGS)[number]

/** Filters in sidebar order. Tag filters match dish tags; food-type filters match the dish's group. */
export const FILTERS = ['all', 'recommended', 'spicy', 'vegetarian', ...FOOD_TYPES] as const
export type Filter = (typeof FILTERS)[number]

export interface DishOrderFields {
  id: string
  foodType: FoodType
  /** Position within its food type, set by the developer. */
  order: number
  tags: readonly Tag[]
}
