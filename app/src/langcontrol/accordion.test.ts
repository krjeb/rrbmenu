import { describe, expect, it } from 'vitest'
import { accordionDelays, accordionDuration } from './accordion'

describe('accordion', () => {
  it('opens from the bottom item up', () => {
    const d = accordionDelays(3, 'open')
    expect(d[2]).toBe(0)
    expect(d[0]).toBeGreaterThan(d[1]!)
  })

  it('closes from the top item down', () => {
    const d = accordionDelays(3, 'close')
    expect(d[0]).toBe(0)
    expect(d[2]).toBeGreaterThan(d[1]!)
  })

  it('closes noticeably faster than it opens', () => {
    expect(accordionDuration(7, 'close')).toBeLessThan(accordionDuration(7, 'open'))
  })

  it('takes no time with no items', () => {
    expect(accordionDuration(0, 'open')).toBe(0)
  })
})
