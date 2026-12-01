import { useLayoutEffect, type RefObject } from 'react'
import { fitSize, labelScale } from '../menu/fitText'

/**
 * Runs `fit` now (in a layout effect: before the first paint) and again when fonts arrive,
 * because Inter's Cyrillic and accented letters load only when text first uses them.
 * Returns the cleanup.
 */
function fitNowAndOnFontLoad(fit: () => void) {
  fit()
  document.fonts.addEventListener('loadingdone', fit)
  return () => document.fonts.removeEventListener('loadingdone', fit)
}

/**
 * Shrinks the element's text, down to `minSize`, until it takes at most `maxLines` lines.
 * If it can't, the element gets `data-relaxed` and is fitted again: its classes can use
 * that to give up a preference, such as a narrow width or breaking only between phrases.
 */
export function useFitText(
  ref: RefObject<HTMLElement | null>,
  text: string,
  maxLines: number,
  minSize: number,
) {
  useLayoutEffect(
    () =>
      fitNowAndOnFontLoad(() => {
        const el = ref.current
        if (!el) return
        delete el.dataset.relaxed
        el.style.fontSize = ''
        const base = parseFloat(getComputedStyle(el).fontSize)
        const fits = (candidate: number) => {
          el.style.fontSize = `${candidate}px`
          const style = getComputedStyle(el)
          const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
          // Half a line of slack: accents can reach outside the line box.
          const tallest = parseFloat(style.lineHeight) * (maxLines + 0.5) + padding
          // The width check catches a single word that is wider than the element.
          return el.scrollHeight <= tallest && el.scrollWidth <= el.clientWidth + 1
        }
        let size = fitSize(base, minSize, fits)
        if (!fits(size)) {
          el.dataset.relaxed = ''
          size = fitSize(base, minSize, fits)
        }
        el.style.fontSize = size === base ? '' : `${size}px`
      }),
    [ref, text, maxLines, minSize],
  )
}

/**
 * Sets `--label-scale` on a list so that its widest `[data-fit]` label fits inside its row.
 * Each label's font size must be multiplied by the variable.
 */
export function useFitLabels(ref: RefObject<HTMLElement | null>, texts: string) {
  useLayoutEffect(() => {
    const fit = () => {
      const list = ref.current
      if (!list) return
      list.style.removeProperty('--label-scale')
      const labels = [...list.querySelectorAll<HTMLElement>('[data-fit]')]
      if (!labels.length) return
      const rowPadding = parseFloat(getComputedStyle(labels[0].parentElement!).paddingLeft)
      // The right margin leaves room for the outline and the pill's rounded end.
      const available = list.clientWidth - rowPadding - 10
      const widest = Math.max(...labels.map((label) => label.offsetWidth))
      list.style.setProperty('--label-scale', String(labelScale(widest, available)))
    }
    const stopWatchingFonts = fitNowAndOnFontLoad(fit)
    // The sidebar's width follows the screen's.
    window.addEventListener('resize', fit)
    return () => {
      stopWatchingFonts()
      window.removeEventListener('resize', fit)
    }
  }, [ref, texts])
}
