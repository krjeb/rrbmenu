/** Timing of the sidebar's category switch. The pill and the labels move together. */
export const SLIDE_MS = 280
export const SLIDE_EASING = 'cubic-bezier(0.4, 0, 0.2, 1)'

/**
 * The dish photos: the old category's photo fades out to the left in its own row, then the new
 * category's photo fades in from the left in its row.
 */
export const PHOTO_OUT_MS = 140
export const PHOTO_GAP_MS = 60
export const PHOTO_IN_MS = 280

export interface PhotoTimings {
  outMs: number
  /** When the new photo starts fading in, counted from the switch. */
  inDelayMs: number
  inMs: number
  /** When both photos are done and the new one may start spinning. */
  totalMs: number
}

export function photoTimings(): PhotoTimings {
  const inDelayMs = PHOTO_OUT_MS + PHOTO_GAP_MS
  return { outMs: PHOTO_OUT_MS, inDelayMs, inMs: PHOTO_IN_MS, totalMs: inDelayMs + PHOTO_IN_MS }
}
