/**
 * Content build (M4): bakes the published Sanity content into app/public/content/
 * (menu.json and WebP photos). Reading needs no token: the dataset is publicly readable.
 * Languages in `deepl` mode are translated first (see translate/setup.ts for the keys).
 *
 *   npm run content                      strict: fails if a released language has missing text
 *   npm run content -- --allow-missing   local development only: the app marks missing text
 *   LAUNCH_CHECKS=1                      also fails on sample content, missing photos or descriptions
 */
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { LANGUAGES } from '../app/src/config/languages'
import { blockingProblems, buildMenu, optionsError, type BuildOptions } from './content/buildMenu'
import { fetchContent } from './content/fetch'
import { syncPhotos, writeSafely } from './content/photos'
import { translatorFromEnvironment } from './translate/setup'

const OUTPUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../app/public/content')

const list = (title: string, lines: string[]) => `${title} (${lines.length}):\n  ${lines.join('\n  ')}`

async function main() {
  const { values } = parseArgs({ options: { 'allow-missing': { type: 'boolean', default: false } } })
  const options: BuildOptions = {
    launchChecks: process.env.LAUNCH_CHECKS === '1',
    allowMissing: values['allow-missing'],
  }
  const invalid = optionsError(options, process.env)
  if (invalid) throw new Error(invalid)

  const content = await fetchContent()
  let result = buildMenu(content)

  // Only languages in `deepl` mode ask for translations. Broken content spends no allowance.
  if (result.translationRequests.length && !result.errors.length) {
    const { translator, sharesCache } = translatorFromEnvironment()
    const { lookup, translated } = await translator.translate(result.translationRequests)
    result = buildMenu(content, LANGUAGES, { translated: lookup })
    if (translated && !sharesCache) {
      console.warn(
        '\nWARNING: SANITY_WRITE_TOKEN is not set, so the new translations are cached on this computer only. ' +
          'The deploy build cannot use them yet.',
      )
    }
  }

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
  // A network error's reason is only in its cause.
  const cause = error instanceof Error && error.cause instanceof Error ? ` (${error.cause.message})` : ''
  console.error(error instanceof Error ? error.message + cause : error)
  process.exitCode = 1
})
