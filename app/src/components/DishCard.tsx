import type { LangCode } from '../config/languages'
import { t } from '../i18n'
import { localize, type MenuDish } from '../menu/model'
import { BanIcon } from './icons'
import { TagIcons } from './TagIcons'
import './DishCard.css'

interface Props {
  dish: MenuDish
  lang: LangCode
  soldOut: boolean
  onOpen: (id: string) => void
}

export function DishCard({ dish, lang, soldOut, onOpen }: Props) {
  const isEnglish = lang === 'en'
  return (
    <div
      role="button"
      tabIndex={soldOut ? -1 : 0}
      className={`dish-card box${soldOut ? ' is-sold-out' : ''}`}
      onClick={() => !soldOut && onOpen(dish.id)}
      aria-disabled={soldOut}
    >
      <img className="dish-card__photo" src={dish.photo} alt="" loading="lazy" />
      <h3 className="dish-card__name t-h3 upper outline">{localize(dish.name, lang)}</h3>
      <p className="dish-card__description t-bd-sm">{localize(dish.description, lang)}</p>
      {!isEnglish && (
        <p className="dish-card__english upper outline" lang="en">
          {dish.name.en}
        </p>
      )}
      {soldOut && (
        <>
          <span className="dish-card__overlay" />
          <BanIcon className="dish-card__ban" strokeWidth={2.2} />
          <span className="dish-card__sold-out t-h3 upper outline">{t(lang, 'soldOut')}</span>
        </>
      )}
      <TagIcons className="dish-card__tags" tags={dish.tags} />
    </div>
  )
}
