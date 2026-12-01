import { describe, expect, it } from 'vitest'
import { gridDesignWidth, gridLayout, MIN_SCALE_FOR_3_COLUMNS, SIDE_MARGIN_SHARE } from './gridLayout'

/** The width at which 3 columns reach their smallest allowed size. */
const threshold = (gridDesignWidth(3) * MIN_SCALE_FOR_3_COLUMNS) / (1 - 2 * SIDE_MARGIN_SHARE)

describe('gridLayout', () => {
  it('uses 2 columns until 3 are large enough', () => {
    expect(gridLayout(threshold - 1).columns).toBe(2)
    expect(gridLayout(threshold + 1).columns).toBe(3)
  })

  it.each([800, 1057, threshold - 1, threshold + 1, 1270, 1600])('fills a %d px wide menu', (width) => {
    const { columns, scale, margin } = gridLayout(width)
    expect(margin).toBeCloseTo(width * SIDE_MARGIN_SHARE)
    expect(gridDesignWidth(columns) * scale + 2 * margin).toBeCloseTo(width)
  })
})
