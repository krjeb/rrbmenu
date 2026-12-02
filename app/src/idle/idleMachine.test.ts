import { describe, expect, it } from 'vitest'
import { IDLE_MS, PROMPT_MS, URGENT_SECONDS, idleReducer, initialIdleState, isUrgent, promptSecondsLeft, type IdleState } from './idleMachine'

const browsingAt = (t: number): IdleState => idleReducer(initialIdleState, { type: 'start-browsing', now: t })

describe('idleReducer', () => {
  it('never starts the timer on S1', () => {
    expect(idleReducer(initialIdleState, { type: 'tick', now: IDLE_MS * 10 })).toEqual({ phase: 's1' })
    expect(idleReducer(initialIdleState, { type: 'touch', now: 5 })).toEqual({ phase: 's1' })
  })

  it('shows the prompt after 60 s without input', () => {
    const s = browsingAt(0)
    expect(idleReducer(s, { type: 'tick', now: IDLE_MS - 1 }).phase).toBe('browsing')
    expect(idleReducer(s, { type: 'tick', now: IDLE_MS }).phase).toBe('prompt')
  })

  it('resets the 60 s timer on any touch while browsing', () => {
    let s = browsingAt(0)
    s = idleReducer(s, { type: 'touch', now: 50_000 })
    expect(idleReducer(s, { type: 'tick', now: IDLE_MS + 1_000 }).phase).toBe('browsing')
    expect(idleReducer(s, { type: 'tick', now: 50_000 + IDLE_MS }).phase).toBe('prompt')
  })

  it('ignores touches during the prompt; only "keep browsing" dismisses it', () => {
    let s = idleReducer(browsingAt(0), { type: 'tick', now: IDLE_MS })
    s = idleReducer(s, { type: 'touch', now: IDLE_MS + 3_000 })
    expect(s).toEqual({ phase: 'prompt', promptStartedAt: IDLE_MS })
    s = idleReducer(s, { type: 'keep-browsing', now: IDLE_MS + 4_000 })
    expect(s).toEqual({ phase: 'browsing', lastActivityAt: IDLE_MS + 4_000 })
  })

  it('returns to S1 when the 8 s countdown ends', () => {
    const s = idleReducer(browsingAt(0), { type: 'tick', now: IDLE_MS })
    expect(idleReducer(s, { type: 'tick', now: IDLE_MS + PROMPT_MS - 1 }).phase).toBe('prompt')
    expect(idleReducer(s, { type: 'tick', now: IDLE_MS + PROMPT_MS })).toEqual({ phase: 's1' })
  })

  it('times the prompt from when the idle period ended, even if a tick arrives late', () => {
    const s = idleReducer(browsingAt(0), { type: 'tick', now: IDLE_MS + 5_000 })
    expect(s).toEqual({ phase: 'prompt', promptStartedAt: IDLE_MS })
    expect(promptSecondsLeft(s, IDLE_MS + 5_000)).toBe(3)
  })
})

describe('promptSecondsLeft', () => {
  it('counts down from 8', () => {
    const s: IdleState = { phase: 'prompt', promptStartedAt: 0 }
    expect(promptSecondsLeft(s, 0)).toBe(8)
    expect(promptSecondsLeft(s, 7_500)).toBe(1)
    expect(promptSecondsLeft(s, 9_000)).toBe(0)
    expect(promptSecondsLeft({ phase: 's1' }, 0)).toBeNull()
  })
})

describe('isUrgent', () => {
  it('is true only for the last few seconds of the countdown', () => {
    expect(isUrgent(PROMPT_MS / 1000)).toBe(false)
    expect(isUrgent(URGENT_SECONDS + 1)).toBe(false)
    expect(isUrgent(URGENT_SECONDS)).toBe(true)
    expect(isUrgent(1)).toBe(true)
  })
})
