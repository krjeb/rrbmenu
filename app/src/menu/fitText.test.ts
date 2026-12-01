import { describe, expect, it } from 'vitest'
import { BREAK_POINT, cardNameLines, fitSize, labelScale } from './fitText'

/** Break points shown as "|". */
const lines = (name: string) => cardNameLines(name).map((line) => line.replaceAll(BREAK_POINT, '|'))

describe('cardNameLines', () => {
  it.each([
    ['Republic炒饭', ['Republic', '炒饭']],
    ['Kampung 볶음밥', ['Kampung', '볶음밥']],
    ['Republicチャーハン', ['Republic', 'チャーハン']],
    ['Republicの焼きそば', ['Republicの', '焼きそば']],
    ['Republic식 볶음 Kway Teow', ['Republic식', '볶음 Kway Teow']],
    ['Republic炒Kway Teow', ['Republic', '炒Kway Teow']],
  ])('gives the leading Latin word of %s its own line', (name, expected) => {
    expect(lines(name)).toEqual(expected)
  })

  it.each(['和牛炒饭', 'XO炒饭', 'Republic Fried Rice', 'Жареный Kway Teow', 'Kampung goreng'])(
    'leaves %s as it is',
    (name) => {
      expect(lines(name)).toEqual([name])
    },
  )

  it.each([
    ['パイナップルチャーハン', 'パイナップル|チャーハン'],
    ['カシューナッツチキン', 'カシューナッツ|チキン'],
    ['エビのパッタイ', 'エビの|パッタイ'],
    ['チキン・チャウメン', 'チキン・チャウメン'],
  ])('lets Japanese %s break before the kind of dish', (name, expected) => {
    expect(lines(name)).toEqual([expected])
  })
})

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
