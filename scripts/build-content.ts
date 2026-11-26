/**
 * Content build (M4): bakes the published Sanity content into app/public/content/
 * (menu.json and WebP photos). Needs no token: the dataset is publicly readable.
 *
 *   npm run content                      strict: fails if a released language has missing text
 *   npm run content -- --allow-missing   local development only: the app marks missing text
 *   LAUNCH_CHECKS=1                      also fails on sample content, missing photos or descriptions
 */
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { DATASET, PROJECT_ID } from '../studio/project'
import {
  CONTENT_QUERY,
  blockingProblems,
  buildMenu,
  optionsError,
  type BuildOptions,
  type RawContent,
} from './content/buildMenu'
import { syncPhotos, writeSafely } from './content/photos'

const OUTPUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../app/public/content')

async function fetchContent(): Promise<RawContent> {
  // The live API, not the CDN: a build triggered by "Publish" must see that change.
  const url = new URL(`https://${PROJECT_ID}.api.sanity.io/v2025-02-19/data/query/${DATASET}`)
  url.searchParams.set('query', CONTENT_QUERY)
  url.searchParams.set('perspective', 'published')
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) })
  if (!response.ok) throw new Error(`Sanity query failed: HTTP ${response.status} ${await response.text()}`)
  return ((await response.json()) as { result: RawContent }).result
}

const list = (title: string, lines: string[]) => `${title} (${lines.length}):\n  ${lines.join('\n  ')}`

async function main() {
  const { values } = parseArgs({ options: { 'allow-missing': { type: 'boolean', default: false } } })
  const options: BuildOptions = {
    launchChecks: process.env.LAUNCH_CHECKS === '1',
    allowMissing: values['allow-missing'],
  }
  const invalid = optionsError(options, process.env)
  if (invalid) throw new Error(invalid)

  const result = buildMenu(await fetchContent())

  // Checked before downloading, so a failing build writes nothing.
  const blocking = blockingProblems(result, options)
  if (blocking.length) {
    for (const { title, lines } of blocking) console.error(`\n${list(title, lines)}`)
    console.error('\nContent build failed. Nothing was written.')
    process.exitCode = 1
    return
  }

  const photos = await syncPhotos(result.photos, path.join(OUTPUT, 'images'))
  await mkdir(OUTPUT, { recursive: true })
  await writeSafely(path.join(OUTPUT, 'menu.json'), JSON.stringify(result.menu))

  if (options.allowMissing && result.missingText.length) {
    console.warn(
      `\nWARNING: ${result.missingText.length} texts are missing in released languages. ` +
        'The app shows them as ⟦…⟧. A normal build fails until they are entered.',
    )
  }
  if (result.launchProblems.length) {
    console.warn(`\nNot ready to launch: ${result.launchProblems.length} problems (LAUNCH_CHECKS=1 lists them).`)
  }
  console.log(
    `\nBuilt ${result.menu.dishes.length} dishes. Photos: ${photos.total} files, ` +
      `${(photos.bytes / 1024 / 1024).toFixed(1)} MB (${photos.downloaded} downloaded).`,
  )
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
