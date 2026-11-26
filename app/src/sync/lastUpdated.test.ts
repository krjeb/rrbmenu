import { describe, expect, it } from 'vitest'
import { timeAgo } from './lastUpdated'

const MINUTE = 60_000
const HOUR = 60 * MINUTE

describe('timeAgo', () => {
  it.each([
    [0, 'just now'],
    [MINUTE - 1, 'just now'],
    [-HOUR, 'just now'],
    [MINUTE, '1 minute ago'],
    [59 * MINUTE, '59 minutes ago'],
    [HOUR, '1 hour ago'],
    [23 * HOUR, '23 hours ago'],
    [24 * HOUR, '1 day ago'],
    [72 * HOUR, '3 days ago'],
  ])('%i ms → %s', (elapsed, text) => {
    expect(timeAgo(0, elapsed)).toBe(text)
  })
})
