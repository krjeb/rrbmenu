import { describe, expect, it } from 'vitest'
import { canOpenDish, popupPosition, stepDish } from './navigation'

const list = ['a', 'b', 'c', 'd']

describe('stepDish', () => {
  it('moves to the next and previous dish', () => {
    expect(stepDish(list, new Set(), 'b', 1)).toBe('c')
    expect(stepDish(list, new Set(), 'b', -1)).toBe('a')
  })

  it('loops at both ends', () => {
    expect(stepDish(list, new Set(), 'd', 1)).toBe('a')
    expect(stepDish(list, new Set(), 'a', -1)).toBe('d')
  })

  it('skips sold-out dishes', () => {
    const soldOut = new Set(['b', 'c'])
    expect(stepDish(list, soldOut, 'a', 1)).toBe('d')
    expect(stepDish(list, soldOut, 'd', -1)).toBe('a')
  })

  it('stays put when only one dish is available', () => {
    expect(stepDish(list, new Set(['a', 'b', 'c']), 'd', 1)).toBe('d')
  })
})

describe('popupPosition', () => {
  it('counts only available dishes', () => {
    expect(popupPosition(list, new Set(['b']), 'c')).toEqual({ index: 2, total: 3 })
  })

  it('returns null for a sold-out or unknown dish', () => {
    expect(popupPosition(list, new Set(['b']), 'b')).toBeNull()
    expect(popupPosition(list, new Set(), 'x')).toBeNull()
  })
})

describe('canOpenDish', () => {
  it('blocks sold-out dishes', () => {
    expect(canOpenDish(new Set(['a']), 'a')).toBe(false)
    expect(canOpenDish(new Set(['a']), 'b')).toBe(true)
  })
})
