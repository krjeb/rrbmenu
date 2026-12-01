import { describe, expect, it } from 'vitest'
import { fitSize, labelScale } from './fitText'

describe('fitSize', () => {
  it('keeps the design size when it fits', () => {
    expect(fitSize(42, 30, () => true)).toBe(42)
  })

  it('shrinks only as far as needed', () => {
    expect(fitSize(42, 30, (size) => size <= 36)).toBe(36)
  })

  it('stops at the smallest size', () => {
    expect(fitSize(42, 30, () => false)).toBe(30)
  })

  it('never enlarges text that is already below the smallest size', () => {
    expect(fitSize(24, 30, () => false)).toBe(24)
  })
})

describe('labelScale', () => {
  it('leaves labels that fit at full size', () => {
    expect(labelScale(180, 200)).toBe(1)
  })

  it('scales down so the widest label fits, rounding down', () => {
    expect(labelScale(224, 200)).toBe(0.89)
  })

  it('does nothing before the labels have been measured', () => {
    expect(labelScale(0, 200)).toBe(1)
    expect(labelScale(224, 0)).toBe(1)
  })
})
