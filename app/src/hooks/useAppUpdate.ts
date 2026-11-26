import { useEffect, useRef, useState } from 'react'
import { updateAction, type UpdatePhase } from '../sync/appUpdate'
import { browserPollEnv, pollWhileVisible } from '../sync/poller'
import { activateUpdate, watchForUpdate } from '../sync/serviceWorker'

/** How often to look for a new build. The tablet may stay open for days. */
const CHECK_MS = 60_000

/** Installs the service worker (production builds only) and applies new versions on S1. */
export function useAppUpdate(onS1: boolean) {
  const [phase, setPhase] = useState<UpdatePhase>('current')
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null)

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
    let stopPolling = () => {}
    let cancelled = false
    navigator.serviceWorker.register('/sw.js').then(
      (registration) => {
        if (cancelled) return
        registrationRef.current = registration
        watchForUpdate(registration, () => setPhase('waiting'))
        stopPolling = pollWhileVisible(() => registration.update(), CHECK_MS, browserPollEnv)
        // Asks the browser not to evict the offline menu when storage runs low.
        void navigator.storage?.persist?.()
      },
      (error) => console.error('Service worker registration failed', error),
    )
    return () => {
      cancelled = true
      stopPolling()
    }
  }, [])

  useEffect(() => {
    const action = updateAction(phase, onS1)
    if (action === 'reload') window.location.reload()
    if (action === 'activate' && registrationRef.current) {
      setPhase('activating')
      activateUpdate(registrationRef.current, () => setPhase('activated'))
    }
  }, [phase, onS1])
}
