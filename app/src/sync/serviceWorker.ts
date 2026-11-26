/**
 * Watches the service worker for new versions. Used instead of vite-plugin-pwa's register
 * helper, which doesn't reload for an update found in the same session as the first install.
 */
type Worker = Pick<ServiceWorker, 'state' | 'postMessage' | 'addEventListener'>

export interface Registration {
  readonly installing: Worker | null
  readonly waiting: Worker | null
  readonly active: Worker | null
  addEventListener: (type: 'updatefound', listener: () => void) => void
}

/** Calls `onWaiting` for each new version that is downloaded and ready to take over. */
export function watchForUpdate(registration: Registration, onWaiting: () => void) {
  const watch = (worker: Worker) => {
    worker.addEventListener('statechange', () => {
      // Without an active worker this is the first install, not an update.
      if (worker.state === 'installed' && registration.active) onWaiting()
    })
  }
  if (registration.waiting && registration.active) onWaiting()
  if (registration.installing) watch(registration.installing)
  registration.addEventListener('updatefound', () => {
    if (registration.installing) watch(registration.installing)
  })
}

/** Lets the waiting version take over, then calls `onActivated`. */
export function activateUpdate(registration: Registration, onActivated: () => void) {
  const worker = registration.waiting
  // Nothing waiting: it has already taken over by itself.
  if (!worker) return onActivated()
  worker.addEventListener('statechange', () => {
    // A `redundant` worker was replaced; `watchForUpdate` reports its replacement.
    if (worker.state === 'activated') onActivated()
  })
  // Handled by the generated service worker.
  worker.postMessage({ type: 'SKIP_WAITING' })
}
