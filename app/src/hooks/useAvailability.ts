import { useEffect, useMemo, useState } from 'react'
import {
  fetchSoldOut,
  listToShow,
  loadSnapshot,
  POLL_MS,
  saveSnapshot,
} from '../sync/availability'
import { browserPollEnv, pollWhileVisible } from '../sync/poller'

const storage = () => window.localStorage
const NONE: readonly string[] = []

/** Polls the sold-out list. Changes reach the screen only on S1. */
export function useAvailability(onS1: boolean) {
  const [latest, setLatest] = useState(() => loadSnapshot(storage))
  const latestList = latest?.soldOut ?? NONE
  // The list saved on the device shows from the start, even offline.
  const [shown, setShown] = useState(latestList)

  // Updated while rendering, so a screen never appears with an outdated list first.
  const next = listToShow(shown, latestList, onS1)
  if (next !== shown) setShown(next)

  useEffect(
    () =>
      pollWhileVisible(
        async (signal) => {
          const soldOut = await fetchSoldOut(signal)
          if (signal.aborted) return
          const snapshot = { soldOut, syncedAt: Date.now() }
          saveSnapshot(storage, snapshot)
          setLatest(snapshot)
        },
        POLL_MS,
        browserPollEnv,
      ),
    [],
  )

  const soldOut: ReadonlySet<string> = useMemo(() => new Set(next), [next])
  return { soldOut, syncedAt: latest?.syncedAt ?? null }
}
