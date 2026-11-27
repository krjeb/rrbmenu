/**
 * Translates the published menu with DeepL into a review file, without changing the menu.
 * Uses allowance only for text that isn't cached. Typed translations are shown for comparison.
 *
 *   npm run translate:preview -- --lang id --dry-run                  what it would cost
 *   npm run translate:preview -- --lang id --dish "Republic Fried"    only matching dishes
 *   npm run translate:preview -- --lang id                            the whole menu
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { parseArgs } from 'node:util'
import { LANGUAGES, type LanguageConfig } from '../app/src/config/languages'
import { buildMenu } from './content/buildMenu'
import { fetchContent } from './content/fetch'
import { reviewFile } from './translate/review'
import { SETTINGS, type TranslatedLang } from './translate/settings'
import { ROOT, translatorFromEnvironment } from './translate/setup'

async function main() {
  const { values } = parseArgs({
    options: {
      lang: { type: 'string' },
      dish: { type: 'string', multiple: true },
      'dry-run': { type: 'boolean', default: false },
    },
  })
  const lang = values.lang as TranslatedLang
  if (!Object.hasOwn(SETTINGS, lang ?? '')) {
    throw new Error(`Choose a language: --lang ${Object.keys(SETTINGS).join('|')}`)
  }

  let content = await fetchContent()
  const wanted = values.dish?.map((name) => name.toLowerCase())
  if (wanted) {
    content = {
      ...content,
      dishes: content.dishes.filter((d) => wanted.some((name) => d.name?.toLowerCase().includes(name))),
    }
    if (!content.dishes.length) throw new Error(`No dish name contains: ${values.dish!.join(', ')}`)
  }

  // As if only English and this language were released, with the language in `deepl` mode.
  const languages: LanguageConfig[] = LANGUAGES.map((l) => ({
    ...l,
    released: l.code === 'en' || l.code === lang,
    mode: l.code === lang ? 'deepl' : 'manual',
  }))
  const result = buildMenu(content, languages, { ignoreManual: true })
  if (result.errors.length) throw new Error(`Fix the content first:\n  ${result.errors.join('\n  ')}`)
  // With a dish filter, interface text is left out to save allowance.
  const requests = result.translationRequests.filter((r) => !wanted || r.kind !== 'ui')

  const { translator, sharesCache } = translatorFromEnvironment()
  const plan = await translator.plan(requests)
  console.log(
    `${requests.length} texts. Not cached yet: ${plan.pending.length}, about ${plan.characters} billed characters.`,
  )
  if (values['dry-run']) return

  const { lookup, translated } = await translator.translate(requests)
  const date = new Date().toISOString().slice(0, 10)
  const suffix = wanted ? '-selected' : ''
  const file = path.join(ROOT, 'translation-reviews', `${lang}${suffix}.md`)
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, reviewFile(lang, requests, lookup, SETTINGS[lang], date))
  console.log(`Review file: ${file}`)
  if (translated && !sharesCache) {
    console.log('Cached on this computer only. Set SANITY_WRITE_TOKEN to share the cache with the deploy build.')
  }
}

main().catch((error) => {
  // A network error's reason is only in its cause.
  const cause = error instanceof Error && error.cause instanceof Error ? ` (${error.cause.message})` : ''
  console.error(error instanceof Error ? error.message + cause : error)
  process.exitCode = 1
})
