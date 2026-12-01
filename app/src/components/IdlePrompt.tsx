import type { LangCode } from '../config/languages'
import { t } from '../i18n'

interface Props {
  lang: LangCode
  secondsLeft: number
  onKeepBrowsing: () => void
}

/** "Still looking at the menu?" Only the button dismisses it; the backdrop ignores touches. */
export function IdlePrompt({ lang, secondsLeft, onKeepBrowsing }: Props) {
  return (
    <div className="absolute inset-0 z-30 grid place-items-center bg-dim-idle" role="alertdialog" aria-modal="true" aria-labelledby="idle-title">
      <div className="relative flex min-h-[249px] w-[425px] flex-col items-center justify-between border-2 border-black bg-white px-[12px] pt-[58px] pb-[12px] text-black shadow-hard">
        <span className="absolute top-[8px] right-[8px] text-grey t-cp-md">{secondsLeft}</span>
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
