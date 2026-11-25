import { useEffect, useRef, useState, type RefObject } from 'react'
import type { LangCode } from '../config/languages'
import { FIXED_EN, t } from '../i18n'
import type { MenuDish } from '../menu/model'
import type { Filter } from '../menu/types'
import { DishCard } from './DishCard'
import './MenuGrid.css'

interface Props {
  lang: LangCode
  filter: Filter
  /** Dishes for the filter, already ordered (sold-out last). */
  dishes: MenuDish[]
  /** Heading count: includes sold-out dishes. */
  count: number
  soldOut: ReadonlySet<string>
  onOpen: (id: string) => void
  scrollRef: RefObject<HTMLDivElement | null>
}

export function MenuGrid({ lang, filter, dishes, count, soldOut, onOpen, scrollRef }: Props) {
  return (
    <section className="menu">
      <p className="menu__reviews t-cp-sm outline" lang="en">
        {FIXED_EN.googleReviews}
      </p>
      <div className="menu__scroll" ref={scrollRef}>
        <h2 className="menu__heading t-h2 upper outline">
          {t(lang, `filter.${filter}`)} ({count})
        </h2>
        <div className="menu__grid">
          {dishes.map((d) => (
            <DishCard key={d.id} dish={d} lang={lang} soldOut={soldOut.has(d.id)} onOpen={onOpen} />
          ))}
        </div>
      </div>
      <ScrollIndicator scrollRef={scrollRef} />
    </section>
  )
}

/** Custom scroll bar (Android Chrome ignores scrollbar styling): white track, black thumb. */
function ScrollIndicator({ scrollRef }: { scrollRef: RefObject<HTMLDivElement | null> }) {
  const [thumb, setThumb] = useState({ top: 0, height: 0 })
  const frame = useRef(0)

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const update = () => {
      cancelAnimationFrame(frame.current)
      frame.current = requestAnimationFrame(() => {
        const { scrollTop, scrollHeight, clientHeight } = el
        if (scrollHeight <= clientHeight) return setThumb({ top: 0, height: 0 })
        const height = Math.max(80, (clientHeight / scrollHeight) * clientHeight)
        const top = (scrollTop / (scrollHeight - clientHeight)) * (clientHeight - height)
        setThumb({ top, height })
      })
    }
    update()
    el.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(el)
    if (el.firstElementChild) observer.observe(el.firstElementChild)
    return () => {
      el.removeEventListener('scroll', update)
      observer.disconnect()
      cancelAnimationFrame(frame.current)
    }
  }, [scrollRef])

  if (thumb.height === 0) return null
  return (
    <div className="menu__track" aria-hidden="true">
      <div className="menu__thumb" style={{ top: thumb.top, height: thumb.height }} />
    </div>
  )
}
