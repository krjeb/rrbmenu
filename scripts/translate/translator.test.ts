import { describe, expect, it, vi } from 'vitest'
import { documentId, sanityCache, type CacheEntry } from './cache'
import type { DeepLApi, TranslateRequest } from './client'
import { SETTINGS } from './settings'
import { createTranslator, describeRequest, type TranslationRequest, type TranslatorDeps } from './translator'

const name = (source: string): TranslationRequest => ({ lang: 'id', source, kind: 'dishName' })
/** A second language without tuning, whatever settings.ts holds. */
const UNTUNED = { modelType: 'quality_optimized' as const, customInstructions: [], glossary: {} }

function memory(initial: CacheEntry[] = []) {
  const entries = [...initial]
  return {
    entries,
    load: vi.fn(async () => [...entries]),
    save: vi.fn(async (added: CacheEntry[]) => void entries.push(...added)),
  }
}

/** Echoes each text with a prefix, keeping any markup. */
function fakeDeepL(translate = (text: string) => `ID ${text}`) {
  return {
    translate: vi.fn(async (r: TranslateRequest) => ({
      translations: r.texts.map(translate),
      billed: r.texts.join('').length,
    })),
    usage: vi.fn(async () => ({ used: 0, limit: 1000 })),
    listGlossaries: vi.fn(async () => []),
    createGlossary: vi.fn(async () => ({ glossary_id: 'g1', name: 'rrbmenu', dictionaries: [] })),
    glossaryEntries: vi.fn(async () => ''),
    putDictionary: vi.fn(async () => {}),
    deleteDictionary: vi.fn(async () => {}),
  } satisfies DeepLApi
}

const setup = (deps: Partial<TranslatorDeps> = {}) => {
  const sanity = memory()
  const local = memory()
  const deepl = fakeDeepL()
  const translator = createTranslator({
    sanity,
    local,
    deepl,
    requireSharedSave: false,
    protectedTerms: ['Republic'],
    ...deps,
  })
  return { translator, sanity, local, deepl }
}

describe('translator', () => {
  it('translates each text once, saves it, then reuses it', async () => {
    const { translator, sanity, local, deepl } = setup()
    const requests = [name('Fried Rice'), name('Fried Rice'), name('Republic Noodles')]

    const first = await translator.translate(requests)
    expect(first.translated).toBe(2)
    expect(requests.map(first.lookup)).toEqual(['ID Fried Rice', 'ID Fried Rice', 'ID Republic Noodles'])
    expect(sanity.entries).toHaveLength(2)
    expect(local.entries).toHaveLength(2)

    deepl.translate.mockClear()
    await expect(translator.translate(requests)).resolves.toMatchObject({ translated: 0, billed: 0 })
    expect(deepl.translate).not.toHaveBeenCalled()
  })

  it('separates HTML from plain text, and sends the target code, context and model', async () => {
    const { translator, deepl } = setup()
    await translator.translate([name('Fried Rice'), name('Republic Noodles')])
    expect(deepl.translate.mock.calls.map(([r]) => [r.targetLang, r.html, r.modelType])).toEqual([
      ['ID', false, 'quality_optimized'],
      ['ID', true, 'quality_optimized'],
    ])
    expect(deepl.translate.mock.calls[0][0].context).toMatch(/name of a dish/)
  })

  it('splits long lists into requests of 50 texts', async () => {
    const { translator, deepl } = setup()
    await translator.translate(Array.from({ length: 51 }, (_, i) => name(`Dish ${i}`)))
    expect(deepl.translate.mock.calls.map(([r]) => r.texts.length)).toEqual([50, 1])
  })

  it('needs no key when everything is cached', async () => {
    const { translator, sanity } = setup()
    await translator.translate([name('Fried Rice')])
    const deploy = createTranslator({ sanity: { load: sanity.load }, requireSharedSave: true, protectedTerms: [] })
    const { lookup } = await deploy.translate([name('Fried Rice')])
    expect(lookup(name('Fried Rice'))).toBe('ID Fried Rice')
  })

  it('spends nothing on a deploy that cannot save the results', async () => {
    const { translator, deepl } = setup({ sanity: { load: async () => [] }, requireSharedSave: true })
    await expect(translator.translate([name('Fried Rice')])).rejects.toThrow(/SANITY_WRITE_TOKEN/)
    expect(deepl.translate).not.toHaveBeenCalled()
  })

  it('explains a missing key', async () => {
    const { translator } = setup({ deepl: undefined })
    await expect(translator.translate([name('Fried Rice')])).rejects.toThrow(/DEEPL_API_KEY/)
  })

  it('shares locally cached results once it can write to Sanity', async () => {
    const local = memory()
    await setup({ local, sanity: { load: async () => [] } }).translator.translate([name('Fried Rice')])
    const { translator, sanity, deepl } = setup({ local })
    await translator.translate([name('Fried Rice')])
    expect(sanity.entries.map((e) => e.translation)).toEqual(['ID Fried Rice'])
    expect(deepl.translate).not.toHaveBeenCalled()
  })

  it('only estimates in a plan', async () => {
    const { translator, deepl, sanity } = setup()
    await expect(translator.plan([name('Republic Noodles')])).resolves.toMatchObject({ characters: 8 })
    expect(deepl.usage).not.toHaveBeenCalled()
    expect(sanity.save).not.toHaveBeenCalled()
  })

  it('stops before translating when the allowance is too low', async () => {
    const deepl = fakeDeepL()
    deepl.usage.mockResolvedValue({ used: 995, limit: 1000 })
    const { translator } = setup({ deepl })
    await expect(translator.translate([name('Fried Rice')])).rejects.toThrow(/allowance too low/)
    expect(deepl.translate).not.toHaveBeenCalled()
  })

  it('rejects and does not cache a result that lost a protected term, but keeps the good ones', async () => {
    const { translator, sanity } = setup({ deepl: fakeDeepL((text) => text.replace('Republic', 'Republik')) })
    await expect(translator.translate([name('Fried Rice'), name('Republic Noodles')])).rejects.toThrow(
      /lost Republic/,
    )
    expect(sanity.entries.map((e) => e.sourceText)).toEqual(['Fried Rice'])
  })

  it('syncs the glossary and uses it only for a language with entries', async () => {
    const settings = { ...SETTINGS, id: { ...SETTINGS.id, glossary: { rice: 'nasi' } }, ru: UNTUNED }
    const { translator, deepl } = setup({ settings })
    await translator.translate([name('Fried Rice'), { lang: 'ru', source: 'Fried Rice', kind: 'dishName' }])
    expect(deepl.createGlossary).toHaveBeenCalled()
    expect(deepl.translate.mock.calls.map(([r]) => r.glossaryId)).toEqual(['g1', undefined])
  })
})

describe('cache key', () => {
  const key = (request: TranslationRequest, settings = SETTINGS, terms: string[] = []) =>
    describeRequest(request, settings, terms).hash

  it('changes with the text, language, kind and model', () => {
    const base = key(name('Fried Rice'))
    expect(key(name('Fried Rice'))).toBe(base)
    const others = [
      key(name('Fried rice')),
      key({ ...name('Fried Rice'), lang: 'ru' }),
      key({ ...name('Fried Rice'), kind: 'addOn' }),
      key(name('Fried Rice'), { ...SETTINGS, id: { ...SETTINGS.id, modelType: 'latency_optimized' } }),
    ]
    expect(new Set([base, ...others]).size).toBe(5)
  })

  it('changes with a glossary entry or protected term only for text that contains it', () => {
    // Its own settings, so that tuning settings.ts can't change what this tests.
    const withGlossary = (glossary: Record<string, string>) => ({
      ...SETTINGS,
      id: { modelType: 'quality_optimized' as const, customInstructions: [], glossary },
    })
    const plain = withGlossary({})
    const rice = withGlossary({ Rice: 'nasi' })
    expect(key(name('Fried rice'), rice)).not.toBe(key(name('Fried rice'), plain))
    expect(key(name('Noodles'), rice)).toBe(key(name('Noodles'), plain))
    expect(key(name('XO Noodles'), plain, ['XO'])).not.toBe(key(name('XO Noodles'), plain))
    expect(key(name('Noodles'), plain, ['XO'])).toBe(key(name('Noodles'), plain))
  })

  it('sends description instructions with descriptions only', async () => {
    const settings = { ...SETTINGS, id: { ...SETTINGS.id, descriptionInstructions: ['Sentence case.'] } }
    const { translator, deepl } = setup({ settings })
    await translator.translate([name('Rice'), { lang: 'id', source: 'Tasty.', kind: 'description' }])
    expect(deepl.translate.mock.calls.map(([r]) => r.customInstructions)).toEqual([[], ['Sentence case.']])
    expect(key(name('Rice'), settings)).toBe(key(name('Rice')))
  })

  it('lets one language translate a term the others keep', async () => {
    const settings = { ...SETTINGS, id: { ...SETTINGS.id, unprotected: ['Kway Teow'] }, ru: UNTUNED }
    const { translator, deepl } = setup({ settings, protectedTerms: ['XO', 'Kway Teow'] })
    await translator.translate([name('Kway Teow'), { lang: 'ru', source: 'Kway Teow', kind: 'dishName' }])
    expect(deepl.translate.mock.calls.map(([r]) => [r.targetLang, r.html])).toEqual([
      ['ID', false],
      ['RU', true],
    ])
  })
})

describe('Sanity cache', () => {
  const entry: CacheEntry = {
    language: 'id',
    sourceText: 'Rice',
    sourceHash: 'a'.repeat(64),
    settingsVersion: 'v1',
    translation: 'Nasi',
  }

  it('cannot write without a token', () => {
    expect(sanityCache(undefined).save).toBeUndefined()
  })

  it('writes public documents and hides the token in errors', async () => {
    const send = vi.fn<typeof fetch>(async () => new Response('denied tok', { status: 403 }))
    await expect(sanityCache('tok', send).save!([entry])).rejects.toThrow('HTTP 403 denied [token]')
    const body = JSON.parse(send.mock.calls[0][1]!.body as string)
    expect(body.mutations[0].createOrReplace).toMatchObject({ _id: documentId(entry), _type: 'translationCache' })
    expect(documentId(entry)).not.toContain('.')
    expect(documentId(entry).length).toBeLessThanOrEqual(128)
  })
})
