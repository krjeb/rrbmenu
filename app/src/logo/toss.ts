/** The logo's wok toss: a small hop with a few yellow dots (like the ones in the logo) flying out. */
export const FIRST_TOSS_MS = 2500
export const TOSS_EVERY_MS = 10000
export const WOK_TOSS_MS = 900
export const GRAIN_MS = 1100

/** Where the grains leave the wok, as a share of the logo's box. */
export const GRAIN_ORIGIN = { left: 42, top: 36 }

/** Sizes are in cqw (1% of the logo's width), so the toss looks the same at any logo size. */
export interface Grain {
  /** Diameter of the dot. */
  size: number
  /** Sideways drift at the end. */
  dx: number
  /** Height of the arc (negative is up). */
  up: number
  /** Where it ends, relative to where it started. */
  fall: number
  rotate: number
  delayMs: number
}

export const GRAINS: Grain[] = [
  { size: 2.8, dx: -9, up: -24, fall: -4, rotate: -220, delayMs: 0 },
  { size: 2, dx: -3, up: -30, fall: -6, rotate: 160, delayMs: 40 },
  { size: 2.4, dx: 4, up: -27, fall: -2, rotate: 260, delayMs: 80 },
  { size: 1.6, dx: 10, up: -22, fall: -3, rotate: -140, delayMs: 20 },
  { size: 2.2, dx: 15, up: -17, fall: 0, rotate: 200, delayMs: 110 },
  { size: 1.8, dx: -14, up: -16, fall: 2, rotate: -300, delayMs: 60 },
]

export function wokKeyframes(): Keyframe[] {
  return [
    { offset: 0, transform: 'translateY(0) rotate(0deg) scaleY(1)' },
    { offset: 0.3, transform: 'translateY(-5cqw) rotate(-6deg) scaleY(1.03)', easing: 'ease-in' },
    { offset: 0.65, transform: 'translateY(0) rotate(1.5deg) scaleY(0.96)' },
    { offset: 0.82, transform: 'translateY(-0.8cqw) rotate(-0.5deg) scaleY(1.01)' },
    { offset: 1, transform: 'translateY(0) rotate(0deg) scaleY(1)' },
  ]
}

export function grainKeyframes(g: Grain): Keyframe[] {
  return [
    { offset: 0, opacity: 0, transform: 'translate(0, 0) rotate(0deg)' },
    { offset: 0.1, opacity: 1 },
    {
      offset: 0.45,
      opacity: 1,
      transform: `translate(${g.dx * 0.6}cqw, ${g.up}cqw) rotate(${g.rotate * 0.5}deg)`,
      easing: 'ease-in',
    },
    { offset: 0.75, opacity: 1 },
    { offset: 1, opacity: 0, transform: `translate(${g.dx}cqw, ${g.fall}cqw) rotate(${g.rotate}deg)` },
  ]
}
