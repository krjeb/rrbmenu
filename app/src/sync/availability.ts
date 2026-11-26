/**
 * The sold-out list: the only content read while the app runs.
 * The last successful result is saved on the device, so it survives restarts and works offline.
 */
import { DATASET, PROJECT_ID } from '../../../studio/project'

export const POLL_MS = 60_000
const TIMEOUT_MS = 15_000
export const STORAGE_KEY = 'rrb.availability'

export interface AvailabilitySnapshot {
  soldOut: readonly string[]
  /** When the tablet last read the list successfully (ms since 1970). */
  syncedAt: number
}

const QUERY = '*[_id == "availability"][0]{"soldOut": soldOut[]._ref}'

/** The API CDN (cheaper on the free plan; Sanity refreshes it on publish). */
export function availabilityUrl(): string {
  const url = new URL(`https://${PROJECT_ID}.apicdn.sanity.io/v2025-02-19/data/query/${DATASET}`)
  url.searchParams.set('query', QUERY)
  url.searchParams.set('perspective', 'published')
  return url.href
}

const isIdList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((id) => typeof id === 'string')

/**
 * Sold-out dish IDs from the query response. An unexpected response throws, so that
 * the last saved list stays in use instead of marking everything available.
 */
export function parseAvailability(body: unknown): string[] {
  const result = (body as { result?: unknown } | null)?.result
  if (typeof result !== 'object' || result === null) {
    throw new Error('No "Sold out today" document in the response')
  }
  // The field is absent until something has been added to the list.
  const soldOut = (result as { soldOut?: unknown }).soldOut ?? []
  if (!Array.isArray(soldOut)) throw new Error('Unexpected sold-out list')
  // A reference to nothing comes back as null.
  const ids = soldOut.filter((id) => id !== null)
  if (!isIdList(ids)) throw new Error('Unexpected sold-out list')
  return ids
}

export async function fetchSoldOut(signal: AbortSignal, request: typeof fetch = fetch): Promise<string[]> {
  const response = await request(availabilityUrl(), {
    cache: 'no-store',
    signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
  })
  if (!response.ok) throw new Error(`Sold-out list: HTTP ${response.status}`)
  return parseAvailability(await response.json())
}

type Store = Pick<Storage, 'getItem' | 'setItem'>

/** Storage can be unavailable or hold damaged data; the app then starts as never synced. */
export function loadSnapshot(storage: () => Store): AvailabilitySnapshot | null {
  try {
    const saved = JSON.parse(storage().getItem(STORAGE_KEY) ?? 'null') as Partial<AvailabilitySnapshot> | null
    if (!saved || !isIdList(saved.soldOut) || typeof saved.syncedAt !== 'number') return null
    return { soldOut: saved.soldOut, syncedAt: saved.syncedAt }
  } catch {
    return null
  }
}

export function saveSnapshot(storage: () => Store, snapshot: AvailabilitySnapshot) {
  try {
    storage().setItem(STORAGE_KEY, JSON.stringify(snapshot))
  } catch {
    // Not saved: the list is still used until the app closes.
  }
}

/**
 * The list on screen. A newer one is queued while a customer is browsing
 * and applied on S1, so the screen never changes mid-browse.
 */
export function listToShow<T>(shown: T, latest: T, onS1: boolean): T {
  return onS1 ? latest : shown
}
