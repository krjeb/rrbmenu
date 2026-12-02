/** The popup fades in quickly; closing is quicker still, but not abrupt. */
export const POPUP_OPEN_MS = 160
export const POPUP_CLOSE_MS = 120
/** How far the X turns while the popup closes; it takes the same time as the fade-out. */
export const CLOSE_ICON_TURN_DEG = 90

export interface Presence<T> {
  /** What is on screen: the current value, or the last one while it fades out. */
  shown: T | undefined
  exiting: boolean
}

/**
 * Keeps a value on screen while it exits. A new value shows at once (opening, or stepping to
 * another dish); no value starts the exit, and the caller clears `shown` when it is over.
 * Returns the same object when nothing changes.
 */
export function presenceStep<T>(state: Presence<T>, value: T | undefined): Presence<T> {
  if (value !== undefined) {
    return value === state.shown && !state.exiting ? state : { shown: value, exiting: false }
  }
  if (state.shown !== undefined && !state.exiting) return { shown: state.shown, exiting: true }
  return state
}

/** The state once the exit has finished. */
export function presenceDone<T>(state: Presence<T>): Presence<T> {
  return state.exiting ? { shown: undefined, exiting: false } : state
}
