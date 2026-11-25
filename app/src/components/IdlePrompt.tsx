import type { LangCode } from '../config/languages'
import { t } from '../i18n'
import './IdlePrompt.css'

interface Props {
  lang: LangCode
  secondsLeft: number
  onKeepBrowsing: () => void
}

/** "Still looking at the menu?" Only the button dismisses it; the backdrop ignores touches. */
export function IdlePrompt({ lang, secondsLeft, onKeepBrowsing }: Props) {
  return (
    <div className="idle" role="alertdialog" aria-modal="true" aria-labelledby="idle-title">
      <div className="idle__box box">
        <span className="idle__countdown t-cp-md">{secondsLeft}</span>
        <p id="idle-title" className="idle__title t-h4">
          {t(lang, 'idle.title')}
        </p>
        <button type="button" className="idle__button t-subtitle" onClick={onKeepBrowsing}>
          {t(lang, 'idle.keepBrowsing')}
        </button>
      </div>
    </div>
  )
}
