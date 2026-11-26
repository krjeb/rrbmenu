import en from '../../app/src/i18n/en.json'
import { FOOD_TYPES, TAGS, type FoodType } from '../../app/src/menu/types'

/** The same names the menu shows in English. */
export const foodTypeTitle = (foodType: FoodType) => en[`filter.${foodType}`]

export const FOOD_TYPE_OPTIONS = FOOD_TYPES.map((value) => ({ value, title: foodTypeTitle(value) }))
export const TAG_OPTIONS = TAGS.map((value) => ({ value, title: en[`tag.${value}`] }))
