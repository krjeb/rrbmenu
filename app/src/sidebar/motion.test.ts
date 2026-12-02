import { describe, expect, it } from 'vitest'
import { photoTimings } from './motion'

describe('photoTimings', () => {
  const t = photoTimings()

  it('fades the new photo in only after the old one is gone', () => {
    expect(t.inDelayMs).toBeGreaterThanOrEqual(t.outMs)
  })

  it('is settled once the new photo has finished fading in', () => {
    expect(t.totalMs).toBe(t.inDelayMs + t.inMs)
  })
})
