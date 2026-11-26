import { describe, expect, it, vi } from 'vitest'
import {
  availabilityUrl,
  fetchSoldOut,
  listToShow,
  loadSnapshot,
  parseAvailability,
  saveSnapshot,
  STORAGE_KEY,
} from './availability'

function memoryStore(initial?: string) {
  const data = new Map<string, string>(initial === undefined ? [] : [[STORAGE_KEY, initial]])
  const store = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  }
  return () => store
}
const blocked = () => {
  throw new Error('SecurityError')
}

describe('availabilityUrl', () => {
  it('asks the API CDN for the published "Sold out today" document', () => {
    const url = new URL(availabilityUrl())
    expect(url.host).toBe('t8samvw2.apicdn.sanity.io')
    expect(url.searchParams.get('perspective')).toBe('published')
    expect(url.searchParams.get('query')).toContain('_id == "availability"')
  })
})

describe('parseAvailability', () => {
  it('reads the sold-out dish IDs', () => {
    expect(parseAvailability({ result: { soldOut: ['a', 'b'] } })).toEqual(['a', 'b'])
  })

  it('treats an empty or absent list as nothing sold out', () => {
    expect(parseAvailability({ result: { soldOut: [] } })).toEqual([])
    expect(parseAvailability({ result: { soldOut: null } })).toEqual([])
  })

  it('ignores broken references', () => {
    expect(parseAvailability({ result: { soldOut: ['a', null] } })).toEqual(['a'])
  })

  it.each([null, {}, { result: null }, { result: { soldOut: 'a' } }, { result: { soldOut: [1] } }])(
    'rejects %j rather than marking everything available',
    (body) => expect(() => parseAvailability(body)).toThrow(),
  )
})

describe('fetchSoldOut', () => {
  const signal = new AbortController().signal

  it('returns the list without using the browser cache', async () => {
    const request = vi.fn<typeof fetch>(async () => Response.json({ result: { soldOut: ['a'] } }))
    await expect(fetchSoldOut(signal, request)).resolves.toEqual(['a'])
    expect(request.mock.calls[0][1]?.cache).toBe('no-store')
  })

  it('fails on an HTTP error, such as a blocked free-plan quota', async () => {
    const request = async () => new Response('', { status: 402 })
    await expect(fetchSoldOut(signal, request)).rejects.toThrow('402')
  })
})

describe('saved list', () => {
  it('comes back after being saved', () => {
    const storage = memoryStore()
    saveSnapshot(storage, { soldOut: ['a'], syncedAt: 5 })
    expect(loadSnapshot(storage)).toEqual({ soldOut: ['a'], syncedAt: 5 })
  })

  it.each([undefined, 'not json', 'null', '{}', '{"soldOut":["a"]}', '{"soldOut":"a","syncedAt":1}'])(
    'is ignored when missing or damaged (%s)',
    (saved) => expect(loadSnapshot(memoryStore(saved))).toBeNull(),
  )

  it('survives storage being unavailable', () => {
    expect(loadSnapshot(blocked)).toBeNull()
    expect(() => saveSnapshot(blocked, { soldOut: [], syncedAt: 1 })).not.toThrow()
  })
})

describe('listToShow', () => {
  it('queues a new list while a customer browses and applies it on S1', () => {
    expect(listToShow(['old'], ['new'], false)).toEqual(['old'])
    expect(listToShow(['old'], ['new'], true)).toEqual(['new'])
  })
})
