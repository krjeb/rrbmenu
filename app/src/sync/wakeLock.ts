export interface WakeLockHandle {
  release: () => Promise<void>
  addEventListener: (type: 'release', listener: () => void) => void
}

export interface WakeLockEnv {
  isVisible: () => boolean
  request: () => Promise<WakeLockHandle>
  /** Calls `retry` whenever it's worth asking again. */
  onRetry: (retry: () => void) => () => void
}

/**
 * Keeps the screen on while the app is visible. The system releases the lock when the
 * app is hidden (and may refuse it, e.g. on low battery), so it is asked for again.
 */
export function keepScreenAwake(env: WakeLockEnv): () => void {
  let lock: WakeLockHandle | null = null
  let pending = false
  let stopped = false

  const acquire = async () => {
    if (stopped || pending || lock || !env.isVisible()) return
    pending = true
    try {
      const handle = await env.request()
      if (stopped) {
        await handle.release()
        return
      }
      lock = handle
      handle.addEventListener('release', () => {
        if (lock === handle) lock = null
      })
    } catch {
      // Refused: a later retry asks again.
    } finally {
      pending = false
    }
  }

  const unsubscribe = env.onRetry(() => void acquire())
  void acquire()

  return () => {
    stopped = true
    unsubscribe()
    void lock?.release().catch(() => {})
    lock = null
  }
}

const RETRY_MS = 30_000

export const browserWakeLockEnv: WakeLockEnv = {
  isVisible: () => document.visibilityState === 'visible',
  // Rejects where the API is missing (it needs HTTPS or localhost).
  request: async () => navigator.wakeLock.request('screen'),
  onRetry: (retry) => {
    document.addEventListener('visibilitychange', retry)
    window.addEventListener('pointerdown', retry, { capture: true, passive: true })
    const timer = window.setInterval(retry, RETRY_MS)
    return () => {
      document.removeEventListener('visibilitychange', retry)
      window.removeEventListener('pointerdown', retry, { capture: true })
      window.clearInterval(timer)
    }
  },
}
