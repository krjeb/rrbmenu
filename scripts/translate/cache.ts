/**
 * Where DeepL results are kept, so only new or changed text uses the allowance:
 * - Sanity `translationCache` documents, shared with the deploy build. The dataset is public,
 *   so reading needs no token; writing needs SANITY_WRITE_TOKEN.
 * - A local file (git-ignored), so nothing is paid for twice before a token exists.
 */
import { mkdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { DATASET, PROJECT_ID } from '../../studio/project'
import { writeSafely } from '../content/photos'

export interface CacheEntry {
  language: string
  sourceText: string
  sourceHash: string
  settingsVersion: string
  translation: string
}

export interface CacheStore {
  load(): Promise<CacheEntry[]>
  save(entries: CacheEntry[]): Promise<void>
}

export function fileCache(file: string): CacheStore {
  async function load(): Promise<CacheEntry[]> {
    const text = await readFile(file, 'utf8').catch((error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') return '[]'
      throw error
    })
    return JSON.parse(text) as CacheEntry[]
  }
  return {
    load,
    async save(entries) {
      const all = new Map((await load()).map((e) => [e.sourceHash, e]))
      for (const entry of entries) all.set(entry.sourceHash, entry)
      await mkdir(path.dirname(file), { recursive: true })
      await writeSafely(file, JSON.stringify([...all.values()], null, 2))
    },
  }
}

const API = `https://${PROJECT_ID}.api.sanity.io/v2025-02-19/data`
const TIMEOUT_MS = 60_000

/** No dot in the ID: a public dataset hides documents whose ID has one. */
export const documentId = (entry: CacheEntry) => `translationCache-${entry.language}-${entry.sourceHash}`

export interface SanityCache {
  load(): Promise<CacheEntry[]>
  /** Absent without a write token. */
  save?: (entries: CacheEntry[]) => Promise<void>
}

export function sanityCache(writeToken: string | undefined, send: typeof fetch = fetch): SanityCache {
  async function load() {
    const url = new URL(`${API}/query/${DATASET}`)
    url.searchParams.set(
      'query',
      '*[_type == "translationCache"]{language, sourceText, sourceHash, settingsVersion, translation}',
    )
    url.searchParams.set('perspective', 'published')
    const response = await send(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })
    if (!response.ok) throw new Error(`Reading the translation cache failed: HTTP ${response.status}`)
    return ((await response.json()) as { result: CacheEntry[] }).result
  }
  if (!writeToken) return { load }
  return {
    load,
    async save(entries) {
      const response = await send(`${API}/mutate/${DATASET}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${writeToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mutations: entries.map((entry) => ({
            createOrReplace: { _id: documentId(entry), _type: 'translationCache', ...entry },
          })),
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      if (!response.ok) {
        const detail = (await response.text()).split(writeToken).join('[token]')
        throw new Error(`Saving to the translation cache failed: HTTP ${response.status} ${detail}`)
      }
    },
  }
}
