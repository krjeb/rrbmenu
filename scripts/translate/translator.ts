/**
 * Resolves translation requests: from the cache first, then DeepL.
 * Everything it talks to is passed in, so it is tested without a network.
 */
import { createHash } from 'node:crypto'
import { languageConfig } from '../../app/src/config/languages'
import type { UiKey } from '../../app/src/i18n'
import type { CacheEntry, CacheStore, SanityCache } from './cache'
import { MAX_TEXTS, type DeepLApi } from './client'
import { dictionariesFrom, syncGlossary } from './glossary'
import { billableLength, lostTerms, protect, protectedIn, restore, type Prepared } from './protect'
import {
  contextFor,
  PROTECTED_TERMS,
  protectedFor,
  SETTINGS,
  type LanguageSettings,
  type TextKind,
  type TranslatedLang,
} from './settings'

export interface TranslationRequest {
  lang: TranslatedLang
  /** The English text. */
  source: string
  kind: TextKind
  uiKey?: UiKey
}

export interface TranslatorDeps {
  sanity: SanityCache
  /** Local runs only. */
  local?: CacheStore
  /** Absent without DEEPL_API_KEY. */
  deepl?: DeepLApi
  /** True on Cloudflare, where a result that can't be saved would be paid for again every build. */
  requireSharedSave: boolean
  settings?: Record<TranslatedLang, LanguageSettings>
  protectedTerms?: readonly string[]
  log?: (message: string) => void
}

interface Item {
  lang: TranslatedLang
  source: string
  context: string
  customInstructions: string[]
  settingsVersion: string
  hash: string
}

const sha = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex')

export function describeRequest(
  request: TranslationRequest,
  settings: Record<TranslatedLang, LanguageSettings> = SETTINGS,
  terms: readonly string[] = PROTECTED_TERMS,
): Item {
  const { lang, source } = request
  const { modelType, glossary, descriptionInstructions = [] } = settings[lang]
  const customInstructions = [
    ...settings[lang].customInstructions,
    ...(request.kind === 'description' ? descriptionInstructions : []),
  ]
  const context = contextFor(request.kind, request.uiKey)
  const lower = source.toLowerCase()
  const settingsVersion = sha({
    modelType,
    customInstructions,
    context,
    // Only what touches this text, so a new term doesn't retranslate the whole language.
    protected: [...new Set(protectedIn(source, protectedFor(settings[lang], terms)))].sort(),
    glossary: Object.entries(glossary)
      .filter(([term]) => lower.includes(term.toLowerCase()))
      .sort(([a], [b]) => a.localeCompare(b)),
  }).slice(0, 16)
  return { lang, source, context, customInstructions, settingsVersion, hash: sha([lang, source, settingsVersion]) }
}

export interface Plan {
  /** Not cached yet: these would be sent to DeepL. */
  pending: Item[]
  /** Estimate of the characters DeepL would bill. */
  characters: number
}

export function createTranslator(deps: TranslatorDeps) {
  const settings = deps.settings ?? SETTINGS
  const terms = deps.protectedTerms ?? PROTECTED_TERMS
  const log = deps.log ?? (() => {})
  const termsFor = (lang: TranslatedLang) => protectedFor(settings[lang], terms)

  async function prepare(requests: TranslationRequest[]) {
    const items = new Map<string, Item>()
    for (const request of requests) {
      const item = describeRequest(request, settings, terms)
      items.set(item.hash, item)
    }
    const shared = new Map((items.size ? await deps.sanity.load() : []).map((e) => [e.sourceHash, e]))
    const local = new Map(((await deps.local?.load()) ?? []).map((e) => [e.sourceHash, e]))
    const found = new Map<string, CacheEntry>()
    // Translated locally and not shared yet: shared as soon as there is a token,
    // so the deploy build uses exactly the text that was reviewed.
    const unshared: CacheEntry[] = []
    for (const hash of items.keys()) {
      const entry = shared.get(hash) ?? local.get(hash)
      if (!entry) continue
      found.set(hash, entry)
      if (!shared.has(hash)) unshared.push(entry)
    }
    const pending = [...items.values()].filter((item) => !found.has(item.hash))
    const characters = pending.reduce((n, item) => n + billableLength(item.source, termsFor(item.lang)), 0)
    return { found, unshared, pending, characters }
  }

  return {
    /** What a run would do, without calling DeepL or saving anything. */
    async plan(requests: TranslationRequest[]): Promise<Plan> {
      const { pending, characters } = await prepare(requests)
      return { pending, characters }
    },

    /** Returns a lookup for the requested translations. Throws if any can't be had. */
    async translate(requests: TranslationRequest[]) {
      const { found, unshared, pending, characters } = await prepare(requests)
      if (unshared.length && deps.sanity.save) await deps.sanity.save(unshared)

      let billed = 0
      if (pending.length) {
        if (deps.requireSharedSave && !deps.sanity.save) {
          throw new Error(
            `${pending.length} texts need translating, but SANITY_WRITE_TOKEN is not set, so the results ` +
              'could not be saved and every build would pay for them again. See docs/DEPLOY.md.',
          )
        }
        const api = deps.deepl
        if (!api) throw new Error(`${pending.length} texts need translating, but DEEPL_API_KEY is not set.`)

        const { used, limit } = await api.usage()
        if (characters > limit - used) {
          throw new Error(`DeepL allowance too low: about ${characters} characters needed, ${limit - used} left.`)
        }
        const glossaryId = await syncGlossary(api, dictionariesFrom(settings))

        // One request shares its language, context and tag handling.
        const groups = new Map<string, { item: Item; prepared: Prepared }[]>()
        for (const item of pending) {
          const prepared = protect(item.source, termsFor(item.lang))
          const key = JSON.stringify([item.lang, item.context, item.customInstructions, prepared.html])
          groups.set(key, [...(groups.get(key) ?? []), { item, prepared }])
        }

        const lost: string[] = []
        for (const group of groups.values()) {
          for (let start = 0; start < group.length; start += MAX_TEXTS) {
            const batch = group.slice(start, start + MAX_TEXTS)
            const { item: first, prepared } = batch[0]
            const { modelType, glossary } = settings[first.lang]
            const result = await api.translate({
              texts: batch.map((b) => b.prepared.text),
              targetLang: languageConfig(first.lang).deeplTarget,
              context: first.context,
              modelType,
              customInstructions: first.customInstructions,
              // DeepL rejects a glossary without a dictionary for the target.
              glossaryId: Object.keys(glossary).length ? glossaryId : undefined,
              html: prepared.html,
            })
            billed += result.billed
            const entries: CacheEntry[] = []
            batch.forEach(({ item, prepared }, index) => {
              const translation = restore(result.translations[index], prepared)
              const missingTerms = lostTerms(item.source, translation, termsFor(item.lang))
              if (!translation || missingTerms.length) {
                lost.push(
                  `${item.lang}: "${item.source}" → "${translation}"` +
                    (missingTerms.length ? ` (lost ${missingTerms.join(', ')})` : ' (empty)'),
                )
                return
              }
              entries.push({
                language: item.lang,
                sourceText: item.source,
                sourceHash: item.hash,
                settingsVersion: item.settingsVersion,
                translation,
              })
            })
            // Saved batch by batch, so a later failure doesn't lose paid translations.
            if (entries.length) {
              await deps.local?.save(entries)
              await deps.sanity.save?.(entries)
              for (const entry of entries) found.set(entry.sourceHash, entry)
            }
          }
        }
        log(`DeepL translated ${pending.length - lost.length} texts (${billed} characters billed).`)
        if (lost.length) throw new Error(`DeepL results that can't be used:\n  ${lost.join('\n  ')}`)
      }

      return {
        billed,
        translated: pending.length,
        lookup: (request: TranslationRequest) => found.get(describeRequest(request, settings, terms).hash)?.translation,
      }
    },
  }
}
