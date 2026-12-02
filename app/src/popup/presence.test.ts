import { describe, expect, it } from 'vitest'
import { POPUP_CLOSE_MS, POPUP_OPEN_MS, presenceDone, presenceStep, type Presence } from './presence'

const none: Presence<string> = { shown: undefined, exiting: false }

describe('presenceStep', () => {
  it('shows a new value at once', () => {
    expect(presenceStep(none, 'a')).toEqual({ shown: 'a', exiting: false })
  })

  it('keeps the same state when nothing changes', () => {
    const s = { shown: 'a', exiting: false }
    expect(presenceStep(s, 'a')).toBe(s)
    expect(presenceStep(none, undefined)).toBe(none)
  })

  it('swaps to another value without exiting', () => {
    expect(presenceStep({ shown: 'a', exiting: false }, 'b')).toEqual({ shown: 'b', exiting: false })
  })

  it('keeps the last value on screen while it exits', () => {
    expect(presenceStep({ shown: 'a', exiting: false }, undefined)).toEqual({ shown: 'a', exiting: true })
  })

  it('stays exiting until done, and cancels the exit when the value returns', () => {
    const exiting = { shown: 'a', exiting: true }
    expect(presenceStep(exiting, undefined)).toBe(exiting)
    expect(presenceStep(exiting, 'a')).toEqual({ shown: 'a', exiting: false })
  })

  it('clears the value only after an exit', () => {
    expect(presenceDone({ shown: 'a', exiting: true })).toEqual(none)
    const open = { shown: 'a', exiting: false }
    expect(presenceDone(open)).toBe(open)
  })
})

describe('popup timing', () => {
  it('closes quicker than it opens', () => {
    expect(POPUP_CLOSE_MS).toBeLessThan(POPUP_OPEN_MS)
  })
})
