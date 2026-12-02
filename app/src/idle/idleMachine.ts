/**
 * Idle reset, driven by timestamps so it can be tested without real timers.
 *
 * - On S1 the idle timer never runs.
 * - While browsing, any touch (tap, swipe, scroll) resets the 60-second timer.
 * - After 60 s without input, the "still browsing" prompt shows an 8-second countdown.
 * - While the prompt shows, only "Yes, keep browsing" dismisses it; other touches do nothing.
 * - If the countdown ends, return to S1 (the caller clears filter, scroll and popup).
 */
export const IDLE_MS = 60_000
export const PROMPT_MS = 8_000

export type IdleState =
  | { phase: 's1' }
  | { phase: 'browsing'; lastActivityAt: number }
  | { phase: 'prompt'; promptStartedAt: number }

export type IdleEvent =
  | { type: 'start-browsing'; now: number }
  | { type: 'touch'; now: number }
  | { type: 'keep-browsing'; now: number }
  | { type: 'tick'; now: number }
  | { type: 'reset' }

export const initialIdleState: IdleState = { phase: 's1' }

export function idleReducer(state: IdleState, event: IdleEvent): IdleState {
  switch (event.type) {
    case 'reset':
      return { phase: 's1' }
    case 'start-browsing':
      return { phase: 'browsing', lastActivityAt: event.now }
    case 'touch':
      return state.phase === 'browsing' ? { phase: 'browsing', lastActivityAt: event.now } : state
    case 'keep-browsing':
      return state.phase === 'prompt' ? { phase: 'browsing', lastActivityAt: event.now } : state
    case 'tick':
      if (state.phase === 'browsing' && event.now - state.lastActivityAt >= IDLE_MS) {
        return { phase: 'prompt', promptStartedAt: state.lastActivityAt + IDLE_MS }
      }
      if (state.phase === 'prompt' && event.now - state.promptStartedAt >= PROMPT_MS) {
        return { phase: 's1' }
      }
      return state
  }
}

/** Whole seconds left on the prompt countdown (8 → 1), or null when no prompt shows. */
export function promptSecondsLeft(state: IdleState, now: number): number | null {
  if (state.phase !== 'prompt') return null
  const left = PROMPT_MS - (now - state.promptStartedAt)
  return Math.max(0, Math.ceil(left / 1000))
}

/** The countdown turns red and pulses once a second for these last seconds. */
export const URGENT_SECONDS = 3

export function isUrgent(secondsLeft: number): boolean {
  return secondsLeft <= URGENT_SECONDS
}
