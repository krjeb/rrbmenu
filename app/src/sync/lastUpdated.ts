/** "5 minutes ago". English only: S1 shows it before a language is chosen. */
export function timeAgo(syncedAt: number, now: number): string {
  // A tablet clock that moved backwards also counts as "just now".
  const minutes = Math.floor((now - syncedAt) / 60_000)
  if (minutes < 1) return 'just now'
  const format = new Intl.RelativeTimeFormat('en', { numeric: 'always' })
  if (minutes < 60) return format.format(-minutes, 'minute')
  if (minutes < 24 * 60) return format.format(-Math.floor(minutes / 60), 'hour')
  return format.format(-Math.floor(minutes / (24 * 60)), 'day')
}
