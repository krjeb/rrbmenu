/** Reads the published menu content from Sanity. */
import { DATASET, PROJECT_ID } from '../../studio/project'
import { CONTENT_QUERY, type RawContent } from './buildMenu'

export async function fetchContent(): Promise<RawContent> {
  // The live API, not the CDN: a build triggered by "Publish" must see that change.
  const url = new URL(`https://${PROJECT_ID}.api.sanity.io/v2025-02-19/data/query/${DATASET}`)
  url.searchParams.set('query', CONTENT_QUERY)
  url.searchParams.set('perspective', 'published')
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) })
  if (!response.ok) throw new Error(`Sanity query failed: HTTP ${response.status} ${await response.text()}`)
  return ((await response.json()) as { result: RawContent }).result
}
