import { useState } from 'react'
import { RELEASED_LANGUAGES, type LangCode } from '../config/languages'
import logo from '../assets/logo-yellow.webp'
import './LanguagePicker.css'

interface Props {
  onPick: (lang: LangCode) => void
  /** "Last updated …" text (English, before a language is chosen), or null before the first sync. */
  lastUpdated: string | null
}

/** S1: nothing is preselected; the yellow rounded style is the pressed state only. */
export function LanguagePicker({ onPick, lastUpdated }: Props) {
  const [pressed, setPressed] = useState<LangCode | null>(null)

  return (
    <main className="s1" lang="en">
      {lastUpdated && <p className="s1__updated t-cp-md">{lastUpdated}</p>}
      <img className="s1__logo" src={logo} alt="Rice Republic" />
      <ul className="s1__languages">
        {RELEASED_LANGUAGES.map((l) => (
          <li key={l.code}>
            <button
              type="button"
              lang={l.htmlLang}
              className={`s1__language t-subtitle${pressed === l.code ? ' is-pressed' : ''}`}
              onPointerDown={() => setPressed(l.code)}
              onPointerLeave={() => setPressed(null)}
              onPointerCancel={() => setPressed(null)}
              onClick={() => {
                setPressed(null)
                onPick(l.code)
              }}
            >
              {l.endonym}
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}
