import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { DoorTransition } from './components/DoorTransition'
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
import { usePresence } from './hooks/usePresence'
import { useLastUpdated } from './hooks/useLastUpdated'
import { useWakeLock } from './hooks/useWakeLock'
import { imagesReady } from './doors/imagesReady'
import { PICK_HOLD_MS } from './doors/timing'
import type { MenuData } from './menu/model'
import { popupPosition, stepDish } from './menu/navigation'
import { dishesForFilter, filterCount } from './menu/ordering'
import type { Filter } from './menu/types'
import { POPUP_CLOSE_MS } from './popup/presence'

export default function App({ menu }: { menu: MenuData }) {
  useDesignScale()
  const [screen, setScreen] = useState<'s1' | 'menu'>('s1')
  const [lang, setLang] = useState<LangCode>('en')
  const [filter, setFilter] = useState<Filter>('all')
  const [openDishId, setOpenDishId] = useState<string | null>(null)
  const [langMenuOpen, setLangMenuOpen] = useState(false)
  /** Doors over the menu after a language is picked; null once they are gone. */
  const [doors, setDoors] = useState<'waiting' | 'opening' | null>(null)
  /** The language just tapped on S1, while its button finishes pressing in. */
  const [picking, setPicking] = useState<LangCode | null>(null)
  const pickTimer = useRef(0)
  useEffect(() => () => window.clearTimeout(pickTimer.current), [])
  const scrollRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  /** Back to S1 with filter, scroll position and popups cleared. */
  const reset = useCallback(() => {
    setScreen('s1')
    setDoors(null)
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

  // The doors stay shut until the menu behind them has its photos on screen, so they never open on a blank menu.
  useEffect(() => {
    if (doors !== 'waiting') return
    let cancelled = false
    const photos = [...(stageRef.current?.querySelectorAll<HTMLImageElement>('img:not(.doors img)') ?? [])].filter((img) => {
      const r = img.getBoundingClientRect()
      return r.bottom > 0 && r.top < window.innerHeight
    })
    void imagesReady(photos, 800).then(() => {
      if (!cancelled) requestAnimationFrame(() => !cancelled && setDoors('opening'))
    })
    return () => {
      cancelled = true
    }
  }, [doors])

  const htmlLang = languageConfig(lang).htmlLang
  useLayoutEffect(() => {
    document.documentElement.lang = screen === 's1' ? 'en' : htmlLang
  }, [htmlLang, screen])

  const dishes = useMemo(() => dishesForFilter(menu.dishes, filter, soldOut), [menu, filter, soldOut])
  const orderedIds = useMemo(() => dishes.map((d) => d.id), [dishes])
  const openDish = openDishId ? menu.dishes.find((d) => d.id === openDishId) : undefined
  // The popup stays mounted while it fades out.
  const popup = usePresence(openDish, POPUP_CLOSE_MS)
  const thumbnail = dishes.find((d) => !soldOut.has(d.id))?.photo?.card ?? null

  if (screen === 's1') {
    return (
      <div className="stage" lang="en">
        <LanguagePicker
          lastUpdated={lastUpdated}
          picked={picking ?? undefined}
          onPick={(code) => {
            if (picking) return
            setPicking(code)
            // Build the menu only once the button has finished pressing in.
            pickTimer.current = window.setTimeout(() => {
              setLang(code)
              setFilter('all')
              setScreen('menu')
              setDoors('waiting')
              setPicking(null)
            }, PICK_HOLD_MS)
          }}
        />
      </div>
    )
  }

  return (
    <div className="stage" lang={htmlLang} ref={stageRef}>
      <Sidebar lang={lang} filter={filter} onFilter={setFilter} thumbnail={thumbnail} dimmed={langMenuOpen} />
      <MenuGrid
        lang={lang}
        filter={filter}
        dishes={dishes}
        count={filterCount(menu.dishes, filter)}
        soldOut={soldOut}
        onOpen={setOpenDishId}
        scrollRef={scrollRef}
        enterKey={doors === 'waiting' ? 'doors-shut' : 'doors-open'}
      />
      {popup.shown && (
        <DishPopup
          dish={popup.shown}
          menu={menu}
          lang={lang}
          position={popupPosition(orderedIds, soldOut, popup.shown.id)}
          exiting={popup.exiting}
          onStep={(dir) => openDish && setOpenDishId(stepDish(orderedIds, soldOut, openDish.id, dir))}
          onClose={() => setOpenDishId(null)}
        />
      )}
      <LanguageControl lang={lang} open={langMenuOpen} onToggle={setLangMenuOpen} onChange={setLang} />
      {doors && (
        <DoorTransition phase={doors} onOpened={() => setDoors(null)}>
          <LanguagePicker lastUpdated={lastUpdated} onPick={() => {}} picked={lang} />
        </DoorTransition>
      )}
      {idle.secondsLeft !== null && idle.state.phase === 'prompt' && (
        <IdlePrompt
          lang={lang}
          secondsLeft={idle.secondsLeft}
          startedAt={idle.state.promptStartedAt}
          onKeepBrowsing={idle.keepBrowsing}
        />
      )}
    </div>
  )
}
