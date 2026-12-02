/** The dish photo when stepping to the next or previous dish. */
export const PHOTO_SHIFT_PX = 80
export const PHOTO_OUT_MS = 150
/** The new photo starts partway through the old one's exit, so they overlap a little. */
export const PHOTO_IN_DELAY_MS = 80
export const PHOTO_IN_MS = 240

export type StepDirection = 1 | -1

/**
 * Horizontal start/end offsets (px) of the leaving and arriving photos.
 * Next (1): both travel right to left. Previous (-1): both travel left to right.
 */
export function photoShifts(direction: StepDirection): { leavingTo: number; arrivingFrom: number } {
  return { leavingTo: -direction * PHOTO_SHIFT_PX, arrivingFrom: direction * PHOTO_SHIFT_PX }
}
