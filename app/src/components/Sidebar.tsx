import type { LangCode } from '../config/languages'
import { t } from '../i18n'
import { FILTERS, type Filter } from '../menu/types'
import logo from '../assets/logo-yellow.webp'
import './Sidebar.css'

interface Props {
  lang: LangCode
  filter: Filter
  onFilter: (filter: Filter) => void
  /** Photo shown in the selected filter's pill (its first available dish). */
  thumbnail: string | null
  dimmed: boolean
}

export function Sidebar({ lang, filter, onFilter, thumbnail, dimmed }: Props) {
  return (
    <nav className="sidebar">
      <div className="sidebar__logo box">
        <img src={logo} alt="Rice Republic" />
      </div>
      <ul className="sidebar__filters">
        {FILTERS.map((f) => {
          const selected = f === filter
          return (
            <li key={f}>
              <button
                type="button"
                className={`sidebar__filter${selected ? ' is-selected' : ''}`}
                aria-pressed={selected}
                onClick={() => onFilter(f)}
              >
                <span className="t-subtitle upper outline">{t(lang, `filter.${f}`)}</span>
                {selected && thumbnail && <img className="sidebar__thumb" src={thumbnail} alt="" />}
              </button>
            </li>
          )
        })}
      </ul>
      <p className="sidebar__allergen t-cp-sm outline">{t(lang, 'allergen')}</p>
      {dimmed && <div className="sidebar__dim" />}
    </nav>
  )
}
