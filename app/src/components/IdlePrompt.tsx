import { useEffect, useRef, useState } from 'react'
import type { LangCode } from '../config/languages'
import { t } from '../i18n'
import { PROMPT_MS, isUrgent } from '../idle/idleMachine'

// ── Countdown number and its ring: tweak position and size here (design px) ──────────────
/** Distance of the ring from the prompt card's top and right edges. */
const COUNTDOWN_OFFSET_PX = 8
/** The ring's outer diameter. The number sits in its centre. */
const COUNTDOWN_RING_PX = 44
/** Thickness of the ring. */
const COUNTDOWN_STROKE_PX = 3
/** Font size of the number. */
const COUNTDOWN_NUMBER_PX = 24
// ─────────────────────────────────────────────────────────────────────────────────────────

const RING_RADIUS = (COUNTDOWN_RING_PX - COUNTDOWN_STROKE_PX) / 2
const RING_LENGTH = 2 * Math.PI * RING_RADIUS

interface Props {
  lang: LangCode
  secondsLeft: number
  /** When the countdown started (ms), so the ring is in step with the number even if the prompt appears late. */
  startedAt: number
  onKeepBrowsing: () => void
}

/** "Still looking at the menu?" Only the button dismisses it; the backdrop ignores touches. */
export function IdlePrompt({ lang, secondsLeft, startedAt, onKeepBrowsing }: Props) {
  const urgent = isUrgent(secondsLeft)
  const counter = useRef<HTMLSpanElement>(null)
  // Fixed once, when the prompt appears: how far into the 8 seconds it already is.
  const [elapsedMs] = useState(() => Math.max(0, Date.now() - startedAt))

  // Once a second, in the last few seconds, the counter pulses.
  useEffect(() => {
    if (!isUrgent(secondsLeft)) return
    counter.current?.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.3)', offset: 0.3 }, { transform: 'scale(1)' }],
      { duration: 500, easing: 'ease-out' },
    )
  }, [secondsLeft])

  return (
    <div className="absolute inset-0 z-30 grid place-items-center bg-dim-idle" role="alertdialog" aria-modal="true" aria-labelledby="idle-title">
      <div className="relative flex min-h-[249px] w-[425px] flex-col items-center justify-between border-2 border-black bg-white px-[12px] pt-[58px] pb-[12px] text-black shadow-hard">
        <span
          ref={counter}
          className={`absolute grid place-items-center ${urgent ? 'text-red' : 'text-orange-2'}`}
          style={{ top: COUNTDOWN_OFFSET_PX, right: COUNTDOWN_OFFSET_PX, width: COUNTDOWN_RING_PX, height: COUNTDOWN_RING_PX }}
        >
          <svg className="absolute inset-0 -rotate-90" viewBox={`0 0 ${COUNTDOWN_RING_PX} ${COUNTDOWN_RING_PX}`} aria-hidden="true">
            <circle
              cx={COUNTDOWN_RING_PX / 2}
              cy={COUNTDOWN_RING_PX / 2}
              r={RING_RADIUS}
              fill="none"
              strokeWidth={COUNTDOWN_STROKE_PX}
              className="stroke-grey/30"
            />
            {/* The ring runs down over the whole countdown. */}
            <circle
              cx={COUNTDOWN_RING_PX / 2}
              cy={COUNTDOWN_RING_PX / 2}
              r={RING_RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth={COUNTDOWN_STROKE_PX}
              strokeLinecap="round"
              strokeDasharray={RING_LENGTH}
              className="idle-ring"
              style={{
                ['--ring-length' as string]: RING_LENGTH,
                animationDuration: `${PROMPT_MS}ms`,
                animationDelay: `${-elapsedMs}ms`,
              }}
            />
          </svg>
          <span className="relative t-cp-md leading-none font-semibold" style={{ fontSize: COUNTDOWN_NUMBER_PX }}>
            {secondsLeft}
          </span>
        </span>
        <p id="idle-title" className="max-w-[300px] text-center text-balance phrase-wrap t-h4 font-bold!">
          {t(lang, 'idle.title')}
        </p>
        <button type="button" className="mt-[40px] h-[46px] self-end border-2 border-black bg-orange-2 px-[14px] text-black t-subtitle" onClick={onKeepBrowsing}>
          {t(lang, 'idle.keepBrowsing')}
        </button>
      </div>
    </div>
  )
}
