import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { DishPopup } from './components/DishPopup'
import { IdlePrompt } from './components/IdlePrompt'
import { LanguageControl } from './components/LanguageControl'
import { LanguagePicker } from './components/LanguagePicker'
import { MenuGrid } from './components/MenuGrid'
import { Sidebar } from './components/Sidebar'
import { languageConfig, type LangCode } from './config/languages'
import { sampleMenu, sampleSoldOut } from './fixtures/sampleMenu'
import { useDesignScale } from './hooks/useDesignScale'
import { useIdle } from './hooks/useIdle'
import { popupPosition, stepDish } from './menu/navigation'
import { dishesForFilter, filterCount } from './menu/ordering'
import type { Filter } from './menu/types'

// M1: sample content. M4 replaces this with menu.json; M5 adds live availability.
const menu = sampleMenu
const soldOut = sampleSoldOut

export default function App() {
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

  // A new filter (or a fresh visit from S1) starts at the top of the list.
  useLayoutEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [filter, screen])

  const htmlLang = languageConfig(lang).htmlLang
  useLayoutEffect(() => {
    document.documentElement.lang = screen === 's1' ? 'en' : htmlLang
  }, [htmlLang, screen])

  const dishes = useMemo(() => dishesForFilter(menu.dishes, filter, soldOut), [filter])
  const orderedIds = useMemo(() => dishes.map((d) => d.id), [dishes])
  const openDish = openDishId ? menu.dishes.find((d) => d.id === openDishId) : undefined
  const thumbnail = dishes.find((d) => !soldOut.has(d.id))?.photo ?? null

  if (screen === 's1') {
    return (
      <div className="stage" lang="en">
        <LanguagePicker
          lastUpdated={null /* M5: time since the tablet's last sync */}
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
