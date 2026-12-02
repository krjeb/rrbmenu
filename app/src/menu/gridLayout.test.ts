import { describe, expect, it } from 'vitest'
import { CARD_WIDTH, gridLayout, SIDE_MARGIN_SHARE } from './gridLayout'

describe('gridLayout', () => {
  it.each([800, 1057, 1120, 1270, 1600])('fills a %d px wide menu with equal margins', (width) => {
    const { scale, margin } = gridLayout(width)
    expect(margin).toBeCloseTo(width * SIDE_MARGIN_SHARE)
    expect(CARD_WIDTH * scale + 2 * margin).toBeCloseTo(width)
  })
})
