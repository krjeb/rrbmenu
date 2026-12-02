import { describe, expect, it } from 'vitest'
import { ENTRANCE_MAX_CARDS, ENTRANCE_STEP_MS, entranceDelays } from './cardEntrance'

describe('entranceDelays', () => {
  it('staggers the cards from the top', () => {
    expect(entranceDelays(3)).toEqual([0, ENTRANCE_STEP_MS, ENTRANCE_STEP_MS * 2])
  })

  it('animates only the first few cards', () => {
    expect(entranceDelays(32)).toHaveLength(ENTRANCE_MAX_CARDS)
  })

  it('handles an empty list', () => {
    expect(entranceDelays(0)).toEqual([])
  })
})
