import { RELEASED_LANGUAGES, languageConfig, type LangCode } from '../config/languages'
import { t } from '../i18n'
import { ChevronDownIcon, ChevronUpIcon } from './icons'
import './LanguageControl.css'

interface Props {
  lang: LangCode
  open: boolean
  onToggle: (open: boolean) => void
  onChange: (lang: LangCode) => void
}

/** Persistent bottom-left language button. Changing language keeps the current view. */
export function LanguageControl({ lang, open, onToggle, onChange }: Props) {
  const current = languageConfig(lang)
  const others = RELEASED_LANGUAGES.filter((l) => l.code !== lang)

  return (
    <>
      {open && <div className="lang-control__catcher" onClick={() => onToggle(false)} />}
      <div className="lang-control">
        {open && (
          <ul className="lang-control__menu">
            {others.map((l) => (
              <li key={l.code}>
                <button
                  type="button"
                  lang={l.htmlLang}
                  className="lang-control__option box t-subtitle"
                  onClick={() => {
                    onChange(l.code)
                    onToggle(false)
                  }}
                >
                  {l.endonym}
                </button>
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          className="lang-control__button box"
          aria-expanded={open}
          aria-label={t(lang, 'a11y.changeLanguage')}
          onClick={() => onToggle(!open)}
        >
          <span className="t-subtitle" lang={current.htmlLang}>
            {current.endonym}
          </span>
          {open ? <ChevronDownIcon /> : <ChevronUpIcon />}
        </button>
      </div>
    </>
  )
}
