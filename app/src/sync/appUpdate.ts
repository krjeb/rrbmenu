/**
 * A new app version (new build: code, menu or photos) downloads in the background
 * and waits. It takes over only on S1, because that reloads the page.
 */
export type UpdatePhase =
  /** No newer version. */
  | 'current'
  /** Downloaded and waiting to take over. */
  | 'waiting'
  /** Told to take over. */
  | 'activating'
  /** Took over; the page still shows the old version until it reloads. */
  | 'activated'

export type UpdateAction = 'activate' | 'reload' | null

/** What to do now. If a customer starts browsing during activation, the reload waits for S1. */
export function updateAction(phase: UpdatePhase, onS1: boolean): UpdateAction {
  if (!onS1) return null
  if (phase === 'waiting') return 'activate'
  if (phase === 'activated') return 'reload'
  return null
}
