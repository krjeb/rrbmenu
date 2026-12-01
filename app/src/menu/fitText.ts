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

/*
 * A long Latin word ("Republic", "Kampung"), with any particle that belongs to it (の, 식),
 * followed by Chinese, Korean or Japanese. Short words ("XO") read better on one line.
 */
const LEADING_WORD =
  /^([A-Za-z]{5,}(?:の|식(?=\s))?)\s*(?=[\p{Script=Han}\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}A-Za-z])(.+)$/u
const CJK = /[\p{Script=Han}\p{Script=Hangul}\p{Script=Hiragana}\p{Script=Katakana}]/u

/*
 * DeepL writes Japanese dish names without spaces ("パイナップルチャーハン"). Card names break
 * only at spaces, punctuation and these invisible points before the word for the kind of dish.
 */
const BEFORE_DISH_WORD = /(?<=[^\s・＆])(?=チャーハン|チャウメン|パッタイ|ブロッコリー|チキン$)/g
/** A zero-width space. Written as a code so that it isn't invisible in this file. */
export const BREAK_POINT = String.fromCharCode(0x200b)

/**
 * A card's dish name as the lines it must start on. In a CJK name, a leading Latin word
 * takes its own line, as in the mockups ("REPUBLIC / 炒饭").
 */
export function cardNameLines(name: string): string[] {
  const match = CJK.test(name) ? LEADING_WORD.exec(name) : null
  const lines = match ? [match[1], match[2]] : [name]
  return lines.map((line) => line.replace(BEFORE_DISH_WORD, BREAK_POINT))
}

/**
 * One scale for a group of one-line labels, so that the widest fits and all stay the same size.
 * `widest` is measured at full size. Rounded down, so that measuring again gives the same result.
 */
export function labelScale(widest: number, available: number): number {
  if (widest <= 0 || available <= 0 || widest <= available) return 1
  return Math.floor((available / widest) * 100) / 100
}
