import { describe, expect, it } from 'vitest'
import { GRAINS, grainKeyframes, wokKeyframes } from './toss'

describe('logo toss', () => {
  it('has a handful of grains that all fly upwards and spread both ways', () => {
    expect(GRAINS.length).toBeGreaterThanOrEqual(4)
    expect(GRAINS.every((g) => g.up < 0)).toBe(true)
    expect(GRAINS.some((g) => g.dx < 0)).toBe(true)
    expect(GRAINS.some((g) => g.dx > 0)).toBe(true)
  })

  it('has each grain invisible at the start and at the end', () => {
    for (const g of GRAINS) {
      const frames = grainKeyframes(g)
      expect(frames[0]).toMatchObject({ offset: 0, opacity: 0 })
      expect(frames.at(-1)).toMatchObject({ offset: 1, opacity: 0 })
    }
  })

  it('settles the wok back where it started', () => {
    const frames = wokKeyframes()
    expect(frames[0]!.transform).toBe(frames.at(-1)!.transform)
  })
})
