import { useEffect, useState } from 'react'
import { lastUpdatedText } from '../i18n'
import { timeAgo } from '../sync/lastUpdated'

const REFRESH_MS = 10_000

/** S1's "Last updated … ago", or null before the first sync. */
export function useLastUpdated(syncedAt: number | null): string | null {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), REFRESH_MS)
    return () => window.clearInterval(timer)
  }, [])
  return syncedAt === null ? null : lastUpdatedText(timeAgo(syncedAt, now))
}
