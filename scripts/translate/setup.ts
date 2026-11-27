/** Connects the translator to DeepL, Sanity and the local cache, using the environment. */
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { fileCache, sanityCache } from './cache'
import { createDeepLClient } from './client'
import { createTranslator } from './translator'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

export function translatorFromEnvironment() {
  // Local secrets. Variables that are already set win. Cloudflare has no .env file.
  const envFile = path.join(ROOT, '.env')
  if (existsSync(envFile)) process.loadEnvFile(envFile)

  const apiKey = process.env.DEEPL_API_KEY?.trim()
  const writeToken = process.env.SANITY_WRITE_TOKEN?.trim()
  const deploying = !!process.env.WORKERS_CI

  const translator = createTranslator({
    deepl: apiKey ? createDeepLClient({ apiKey }) : undefined,
    sanity: sanityCache(writeToken),
    local: deploying ? undefined : fileCache(path.join(ROOT, '.translation-cache/cache.json')),
    requireSharedSave: deploying,
    log: console.log,
  })
  return { translator, sharesCache: !!writeToken }
}
