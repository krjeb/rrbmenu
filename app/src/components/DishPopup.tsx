import { useRef } from 'react'
import type { LangCode } from '../config/languages'
import { t } from '../i18n'
import { localize, type MenuData, type MenuDish } from '../menu/model'
import type { PopupPosition } from '../menu/navigation'
import { TAGS } from '../menu/types'
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from './icons'
import { TAG_ICONS } from './tagIconUrls'
import './DishPopup.css'

interface Props {
  dish: MenuDish
  menu: MenuData
  lang: LangCode
  position: PopupPosition | null
  onStep: (direction: 1 | -1) => void
  onClose: () => void
}

const SWIPE_MIN_PX = 60

/** Full-screen dish detail. Closes only with the X; swipe or arrows move within the active filter. */
export function DishPopup({ dish, menu, lang, position, onStep, onClose }: Props) {
  const start = useRef<{ x: number; y: number } | null>(null)
  const isEnglish = lang === 'en'
  const note = dish.noteId ? menu.notes[dish.noteId] : undefined
  const addOns = dish.addOnIds.map((id) => menu.addOns[id]).filter(Boolean)
  const tags = TAGS.filter((tag) => dish.tags.includes(tag))
  const canStep = (position?.total ?? 0) > 1

  return (
    <div
      className="popup"
      role="dialog"
      aria-modal="true"
      aria-label={dish.name.en}
      onPointerDown={(e) => (start.current = { x: e.clientX, y: e.clientY })}
      onPointerUp={(e) => {
        const s = start.current
        start.current = null
        if (!s || !canStep) return
        const dx = e.clientX - s.x
        const dy = e.clientY - s.y
        if (Math.abs(dx) >= SWIPE_MIN_PX && Math.abs(dx) > Math.abs(dy)) onStep(dx < 0 ? 1 : -1)
      }}
    >
      <div className="popup__frame">
        <img className="popup__photo" src={dish.photo} alt="" />
        <div className="popup__header">
          <div className="popup__meta">
            {!isEnglish && (
              <p className="popup__english t-h4 upper outline" lang="en">
                {dish.name.en}
              </p>
            )}
            {tags.map((tag) => (
              <span key={tag} className="popup__chip t-cp-md upper">
                <img src={TAG_ICONS[tag]} alt="" />
                {t(lang, `tag.${tag}`)}
              </span>
            ))}
          </div>
          <h2 className="popup__name t-h2 upper outline">{localize(dish.name, lang)}</h2>
        </div>
        <div className="popup__text">
          {note && <p className="t-bd-md">{localize(note, lang)}</p>}
          <p className="t-bd-md">{localize(dish.description, lang)}</p>
          {addOns.length > 0 && (
            <>
              <h3 className="popup__addons-heading t-h5">{t(lang, 'addOns.heading')}</h3>
              <ul className="popup__addons t-bd-md">
                {addOns.map((a) => (
                  <li key={a.en}>{localize(a, lang)}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      <button type="button" className="popup__close" aria-label={t(lang, 'a11y.close')} onClick={onClose}>
        <CloseIcon />
      </button>

      {canStep && (
        <div className="popup__nav">
          <button type="button" aria-label={t(lang, 'a11y.previousDish')} onClick={() => onStep(-1)}>
            <ChevronLeftIcon />
          </button>
          <button type="button" aria-label={t(lang, 'a11y.nextDish')} onClick={() => onStep(1)}>
            <ChevronRightIcon />
          </button>
        </div>
      )}
      {position && (
        <p className="popup__counter t-cp-md">
          {position.index} / {position.total}
        </p>
      )}
      <p className="popup__allergen t-cp-sm outline">{t(lang, 'allergen')}</p>
    </div>
  )
}
