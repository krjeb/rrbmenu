/*
 * Translations run longer than English (Russian especially), so some text shrinks
 * to fit its space. The measuring is in hooks/useFitText.ts. Sizes are design px.
 */

/** The largest size from `base` down to `min`, in whole steps, that fits. `min` if none does. */
export function fitSize(base: number, min: number, fits: (size: number) => boolean): number {
  for (let size = base; size > min; size -= 1) {
    if (fits(size)) return size
  }
  return Math.min(base, min)
}

/**
 * One scale for a group of one-line labels, so that the widest fits and all stay the same size.
 * `widest` is measured at full size. Rounded down, so that measuring again gives the same result.
 */
export function labelScale(widest: number, available: number): number {
  if (widest <= 0 || available <= 0 || widest <= available) return 1
  return Math.floor((available / widest) * 100) / 100
}
