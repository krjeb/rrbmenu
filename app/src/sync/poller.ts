export interface PollEnv {
  isVisible: () => boolean
  /** Calls `wake` when the app comes back to the screen or the network returns. */
  onWake: (wake: () => void) => () => void
}

/**
 * Runs `task` now, every `intervalMs` while the app is visible, and on waking.
 * Runs never overlap, and a failed run (for example offline) just waits for the next one.
 * Returns a function that stops polling and aborts the current run.
 */
export function pollWhileVisible(
  task: (signal: AbortSignal) => Promise<unknown>,
  intervalMs: number,
  env: PollEnv,
): () => void {
  const stopped = new AbortController()
  let running = false

  const run = async () => {
    if (running || stopped.signal.aborted || !env.isVisible()) return
    running = true
    try {
      await task(stopped.signal)
    } catch {
      // No offline warning by design (spec section 10).
    } finally {
      running = false
    }
  }

  const timer = setInterval(() => void run(), intervalMs)
  const unsubscribe = env.onWake(() => void run())
  void run()

  return () => {
    stopped.abort()
    clearInterval(timer)
    unsubscribe()
  }
}

export const browserPollEnv: PollEnv = {
  isVisible: () => document.visibilityState === 'visible',
  onWake: (wake) => {
    document.addEventListener('visibilitychange', wake)
    window.addEventListener('online', wake)
    return () => {
      document.removeEventListener('visibilitychange', wake)
      window.removeEventListener('online', wake)
    }
  },
}
