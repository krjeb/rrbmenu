import { useLayoutEffect } from 'react'

export const DESIGN_WIDTH = 1366
export const DESIGN_HEIGHT = 1024

/** Zoom factor that fits the 1366×1024 design inside the viewport. */
export function designScale(width: number, height: number): number {
  return Math.min(width / DESIGN_WIDTH, height / DESIGN_HEIGHT)
}

/**
 * Sets `--u` on <html>. `.stage` uses it as its CSS zoom, so all CSS can be written
 * in design pixels. On 16:10 screens the stage is wider than 1366 design px and
 * exactly 1024 tall, so layouts anchor to edges rather than assume 1366 wide.
 */
export function useDesignScale(): void {
  useLayoutEffect(() => {
    const apply = () => {
      const u = designScale(window.innerWidth, window.innerHeight)
      document.documentElement.style.setProperty('--u', String(u))
    }
    apply()
    window.addEventListener('resize', apply)
    return () => window.removeEventListener('resize', apply)
  }, [])
}
