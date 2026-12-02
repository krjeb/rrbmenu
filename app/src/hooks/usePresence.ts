import { useEffect, useState } from 'react'
import { presenceDone, presenceStep, type Presence } from '../popup/presence'

/** Keeps `value` mounted for `exitMs` after it goes away, so it can fade out. */
export function usePresence<T>(value: T | undefined, exitMs: number): Presence<T> {
  const [state, setState] = useState<Presence<T>>({ shown: value, exiting: false })
  const next = presenceStep(state, value)
  if (next !== state) setState(next)

  useEffect(() => {
    if (!state.exiting) return
    const timer = window.setTimeout(() => setState(presenceDone), exitMs)
    return () => window.clearTimeout(timer)
  }, [state.exiting, exitMs])

  return next
}
