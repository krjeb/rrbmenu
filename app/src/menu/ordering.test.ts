import { describe, expect, it } from 'vitest'
import { dishesForFilter, filterCount } from './ordering'
import type { DishOrderFields } from './types'

const dishes: DishOrderFields[] = [
  { id: 'kra-pao', foodType: 'stir-fry', order: 1, tags: ['spicy', 'beef'] },
  { id: 'wagyu', foodType: 'fried-rice', order: 2, tags: ['recommended'] },
  { id: 'chow-tofu', foodType: 'chow-mein', order: 1, tags: ['vegetarian'] },
  { id: 'republic', foodType: 'fried-rice', order: 1, tags: ['recommended', 'spicy'] },
  { id: 'kway-teow', foodType: 'noodles', order: 1, tags: [] },
  { id: 'pad-thai', foodType: 'pad-thai', order: 1, tags: ['recommended'] },
]
const none = new Set<string>()
const ids = (list: DishOrderFields[]) => list.map((d) => d.id)

describe('dishesForFilter', () => {
  it('orders All by food type, then by order within the group', () => {
    expect(ids(dishesForFilter(dishes, 'all', none))).toEqual([
      'republic',
      'wagyu',
      'kway-teow',
      'chow-tofu',
      'pad-thai',
      'kra-pao',
    ])
  })

  it('applies one tag or food-type filter at a time, keeping menu order', () => {
    expect(ids(dishesForFilter(dishes, 'recommended', none))).toEqual(['republic', 'wagyu', 'pad-thai'])
    expect(ids(dishesForFilter(dishes, 'spicy', none))).toEqual(['republic', 'kra-pao'])
    expect(ids(dishesForFilter(dishes, 'fried-rice', none))).toEqual(['republic', 'wagyu'])
  })

  it('moves sold-out dishes to the end in menu order', () => {
    const soldOut = new Set(['republic', 'chow-tofu'])
    expect(ids(dishesForFilter(dishes, 'all', soldOut))).toEqual([
      'wagyu',
      'kway-teow',
      'pad-thai',
      'kra-pao',
      'republic',
      'chow-tofu',
    ])
  })

  it('does not mutate the input', () => {
    const before = ids(dishes)
    dishesForFilter(dishes, 'all', none)
    expect(ids(dishes)).toEqual(before)
  })
})

describe('filterCount', () => {
  it('counts every matching dish, including sold-out ones', () => {
    expect(filterCount(dishes, 'all')).toBe(6)
    expect(filterCount(dishes, 'recommended')).toBe(3)
    expect(filterCount(dishes, 'vegetarian')).toBe(1)
  })
})
