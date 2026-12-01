import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { DishPopup } from './components/DishPopup'
import { IdlePrompt } from './components/IdlePrompt'
import { LanguageControl } from './components/LanguageControl'
import { LanguagePicker } from './components/LanguagePicker'
import { MenuGrid } from './components/MenuGrid'
import { Sidebar } from './components/Sidebar'
import { languageConfig, type LangCode } from './config/languages'
import { useAppUpdate } from './hooks/useAppUpdate'
import { useAvailability } from './hooks/useAvailability'
import { useDesignScale } from './hooks/useDesignScale'
import { useIdle } from './hooks/useIdle'
import { useLastUpdated } from './hooks/useLastUpdated'
import { useWakeLock } from './hooks/useWakeLock'
import type { MenuData } from './menu/model'
import { popupPosition, stepDish } from './menu/navigation'
import { dishesForFilter, filterCount } from './menu/ordering'
import type { Filter } from './menu/types'

export default function App({ menu }: { menu: MenuData }) {
  useDesignScale()
  const [screen, setScreen] = useState<'s1' | 'menu'>('s1')
  const [lang, setLang] = useState<LangCode>('en')
  const [filter, setFilter] = useState<Filter>('all')
  const [openDishId, setOpenDishId] = useState<string | null>(null)
  const [langMenuOpen, setLangMenuOpen] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  /** Back to S1 with filter, scroll position and popups cleared. */
  const reset = useCallback(() => {
    setScreen('s1')
    setFilter('all')
    setOpenDishId(null)
    setLangMenuOpen(false)
  }, [])
  const idle = useIdle(screen === 'menu', reset)
  // New sold-out lists and app versions wait until the screen is S1.
  const { soldOut, syncedAt } = useAvailability(screen === 's1')
  useAppUpdate(screen === 's1')
  useWakeLock()
  const lastUpdated = useLastUpdated(syncedAt)

  // A new filter (or a fresh visit from S1) starts at the top of the list.
  useLayoutEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [filter, screen])

  const htmlLang = languageConfig(lang).htmlLang
  useLayoutEffect(() => {
    document.documentElement.lang = screen === 's1' ? 'en' : htmlLang
  }, [htmlLang, screen])

  const dishes = useMemo(() => dishesForFilter(menu.dishes, filter, soldOut), [menu, filter, soldOut])
  const orderedIds = useMemo(() => dishes.map((d) => d.id), [dishes])
  const openDish = openDishId ? menu.dishes.find((d) => d.id === openDishId) : undefined
  const thumbnail = dishes.find((d) => !soldOut.has(d.id))?.photo?.card ?? null

  if (screen === 's1') {
    return (
      <div className="stage" lang="en">
        <LanguagePicker
          lastUpdated={lastUpdated}
          onPick={(code) => {
            setLang(code)
            setFilter('all')
            setScreen('menu')
          }}
        />
      </div>
    )
  }

  return (
    <div className="stage" lang={htmlLang}>
      <Sidebar lang={lang} filter={filter} onFilter={setFilter} thumbnail={thumbnail} dimmed={langMenuOpen} />
      <MenuGrid
        lang={lang}
        filter={filter}
        allDishes={menu.dishes}
        dishes={dishes}
        count={filterCount(menu.dishes, filter)}
        soldOut={soldOut}
        onOpen={setOpenDishId}
        scrollRef={scrollRef}
      />
      {openDish && (
        <DishPopup
          dish={openDish}
          menu={menu}
          lang={lang}
          position={popupPosition(orderedIds, soldOut, openDish.id)}
          onStep={(dir) => setOpenDishId(stepDish(orderedIds, soldOut, openDish.id, dir))}
          onClose={() => setOpenDishId(null)}
        />
      )}
      <LanguageControl lang={lang} open={langMenuOpen} onToggle={setLangMenuOpen} onChange={setLang} />
      {idle.secondsLeft !== null && (
        <IdlePrompt lang={lang} secondsLeft={idle.secondsLeft} onKeepBrowsing={idle.keepBrowsing} />
      )}
    </div>
  )
}
