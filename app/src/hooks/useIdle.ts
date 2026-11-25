import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { idleReducer, initialIdleState, promptSecondsLeft, type IdleState } from '../idle/idleMachine'

const ACTIVITY_EVENTS = ['pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'] as const
const TICK_MS = 250

export interface IdleControls {
  state: IdleState
  /** Countdown shown on the prompt, or null when it isn't showing. */
  secondsLeft: number | null
  keepBrowsing: () => void
}

/**
 * Runs the idle timer while `browsing` is true and calls `onReset` when it returns to S1.
 * Any touch, swipe or scroll counts as activity (scroll is captured from every element).
 */
export function useIdle(browsing: boolean, onReset: () => void): IdleControls {
  const [state, dispatch] = useReducer(idleReducer, initialIdleState)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    dispatch(browsing ? { type: 'start-browsing', now: Date.now() } : { type: 'reset' })
  }, [browsing])

  useEffect(() => {
    if (!browsing) return
    const onActivity = () => dispatch({ type: 'touch', now: Date.now() })
    for (const e of ACTIVITY_EVENTS) window.addEventListener(e, onActivity, { capture: true, passive: true })
    const timer = window.setInterval(() => {
      const t = Date.now()
      setNow(t)
      dispatch({ type: 'tick', now: t })
    }, TICK_MS)
    return () => {
      for (const e of ACTIVITY_EVENTS) window.removeEventListener(e, onActivity, { capture: true })
      window.clearInterval(timer)
    }
  }, [browsing])

  // Reset only on the prompt → S1 transition (the countdown ran out), not when
  // browsing starts and the machine is still in its initial S1 state.
  const previousPhase = useRef(state.phase)
  useEffect(() => {
    if (previousPhase.current === 'prompt' && state.phase === 's1') onReset()
    previousPhase.current = state.phase
  }, [state.phase, onReset])

  const keepBrowsing = useCallback(() => dispatch({ type: 'keep-browsing', now: Date.now() }), [])

  return { state, secondsLeft: promptSecondsLeft(state, now), keepBrowsing }
}
