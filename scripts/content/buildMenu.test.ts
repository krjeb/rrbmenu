import { describe, expect, it, vi } from 'vitest'
import { LANGUAGES } from '../../app/src/config/languages'
import { blockingProblems, buildMenu, optionsError, type RawContent, type RawDish } from './buildMenu'

// Most tests release only English and Indonesian, so that later releases don't change them.
const TWO_LANGUAGES = LANGUAGES.map((l) => ({ ...l, released: l.code === 'en' || l.code === 'id' }))
const build = (
  raw: RawContent,
  languages = TWO_LANGUAGES,
  translation?: Parameters<typeof buildMenu>[2],
) => buildMenu(raw, languages, translation)

// Complete typed interface text, so these tests don't depend on what the real id.json holds.
vi.mock('../../app/src/i18n/id.json', async () => {
  const { default: en } = await import('../../app/src/i18n/en.json')
  return { default: { ...Object.fromEntries(Object.keys(en).map((key) => [key, `ID ${key}`])), soldOut: 'Habis' } }
})

const dish = (overrides: Partial<RawDish> = {}): RawDish => ({
  _id: 'dish-a',
  name: 'Dish A',
  nameTranslations: { id: 'Hidangan A' },
  foodType: 'noodles',
  order: 1,
  description: { _type: 'localizedText', en: 'Tasty.', id: 'Enak.' },
  tags: ['chicken'],
  noteId: 'note-n',
  addOnIds: ['addon-egg'],
  photo: { assetId: 'image-abc-1080x1080-png', url: 'https://cdn.example/abc.png' },
  isSample: false,
  ...overrides,
})

const content = (...dishes: RawDish[]): RawContent => ({
  dishes: dishes.length ? dishes : [dish()],
  notes: [
    { _id: 'note-n', title: 'Noodle note', text: { en: 'A note.', id: 'Catatan.' } },
    { _id: 'note-unused', title: 'Unused', text: { en: 'Unused.' } },
  ],
  addOns: [
    { _id: 'addon-egg', name: { en: 'Fried eggs', id: 'Telur goreng' } },
    { _id: 'addon-unused', name: { en: 'Unused' } },
  ],
})

const strict = { launchChecks: false, allowMissing: false }

describe('buildMenu', () => {
  it('builds a complete menu with no problems', () => {
    const result = build(content())
    expect(result).toMatchObject({ errors: [], missingText: [], launchProblems: [] })
    expect(result.menu.dishes).toEqual([
      {
        id: 'dish-a',
        foodType: 'noodles',
        order: 1,
        tags: ['chicken'],
        name: { en: 'Dish A', id: 'Hidangan A' },
        description: { en: 'Tasty.', id: 'Enak.' },
        noteId: 'note-n',
        addOnIds: ['addon-egg'],
        photo: {
          card: '/content/images/abc-1080x1080-png-w600-q82.webp',
          popup: '/content/images/abc-1080x1080-png-w1080-q82.webp',
        },
      },
    ])
  })

  it('leaves out unused notes and add-ons without checking them', () => {
    const { menu, missingText } = build(content())
    expect(Object.keys(menu.notes)).toEqual(['note-n'])
    expect(Object.keys(menu.addOns)).toEqual(['addon-egg'])
    expect(missingText).toEqual([])
  })

  it('puts dishes in menu order', () => {
    const { menu } = build(
      content(
        dish({ _id: 'c', foodType: 'stir-fry', order: 1 }),
        dish({ _id: 'b', foodType: 'fried-rice', order: 2 }),
        dish({ _id: 'a', foodType: 'fried-rice', order: 1 }),
      ),
    )
    expect(menu.dishes.map((d) => d.id)).toEqual(['a', 'b', 'c'])
  })

  it('downloads each photo once, in two widths, even when dishes share it', () => {
    const { photos } = build(content(dish(), dish({ _id: 'dish-b', order: 2 })))
    expect(photos.map((p) => p.url)).toEqual([
      'https://cdn.example/abc.png?w=600&q=82&fm=webp&fit=max',
      'https://cdn.example/abc.png?w=1080&q=82&fm=webp&fit=max',
    ])
  })
})

describe('missing text', () => {
  const untranslated = (): RawContent => ({
    dishes: [dish({ nameTranslations: undefined, description: { en: 'Tasty.', id: '   ' } })],
    notes: [{ _id: 'note-n', title: 'Noodle note', text: { en: 'A note.' } }],
    addOns: [{ _id: 'addon-egg', name: { en: 'Fried eggs' } }],
  })

  it('reports each missing translation and never falls back to English', () => {
    const result = build(untranslated())
    expect(result.missingText).toEqual([
      'id: dish "Dish A" name',
      'id: add-on "Fried eggs"',
      'id: dish "Dish A" description',
      'id: group note "Noodle note"',
    ])
    expect(result.menu.dishes[0].name).toEqual({ en: 'Dish A' })
    expect(result.menu.dishes[0].description).toEqual({ en: 'Tasty.' })
    expect(result.menu.addOns['addon-egg']).toEqual({ en: 'Fried eggs' })
  })

  it('reports a shared add-on once', () => {
    const raw = untranslated()
    raw.dishes.push(dish({ _id: 'dish-b', name: 'Dish B', order: 2 }))
    const lines = build(raw).missingText.filter((line) => line.includes('add-on'))
    expect(lines).toEqual(['id: add-on "Fried eggs"'])
  })

  it('fails a strict build, but not one that allows missing text', () => {
    const result = build(untranslated())
    expect(blockingProblems(result, strict).map((s) => s.title)).toEqual(['Missing text in released languages'])
    expect(blockingProblems(result, { ...strict, allowMissing: true })).toEqual([])
  })

  it('ignores unreleased languages and leaves their text out of the menu', () => {
    const { menu, missingText } = build(content(dish({ nameTranslations: { id: 'Hidangan A', fr: 'Plat A' } })))
    expect(missingText).toEqual([])
    expect(menu.dishes[0].name).toEqual({ en: 'Dish A', id: 'Hidangan A' })
  })

  it('checks a language as soon as it is released, including interface text', () => {
    const languages = TWO_LANGUAGES.map((l) => (l.code === 'fr' ? { ...l, released: true } : l))
    const { missingText } = build(content(), languages)
    expect(missingText).toContain('fr: dish "Dish A" name')
    expect(missingText).toContain('fr: interface text "allergen" (app/src/i18n/fr.json)')
  })

  it('releases V2 to V5: DeepL is asked for the added languages, and without it the build fails', () => {
    const result = buildMenu(content())
    expect(LANGUAGES.filter((l) => l.released).map((l) => l.code)).toEqual(
      ['en', 'id', 'zh', 'ko', 'ja', 'ru', 'fr', 'es'],
    )
    // The fixture has typed Indonesian text, so DeepL isn't asked for it.
    expect(new Set(result.translationRequests.map((r) => r.lang))).toEqual(new Set(['zh', 'ko', 'ja', 'ru', 'fr', 'es']))
    expect(blockingProblems(result, strict).map((s) => s.title)).toEqual(['Missing text in released languages'])
  })
})

describe('deepl mode', () => {
  const languages = TWO_LANGUAGES.map((l) => (l.code === 'id' ? { ...l, mode: 'deepl' as const } : l))
  const partly = () => content(dish({ nameTranslations: undefined }))

  it('asks for nothing while every language is manual', () => {
    const manual = TWO_LANGUAGES.map((l) => ({ ...l, mode: 'manual' as const }))
    expect(build(partly(), manual).translationRequests).toEqual([])
  })

  it('asks only for text without a manual translation', () => {
    const result = build(partly(), languages)
    expect(result.translationRequests).toEqual([
      { lang: 'id', source: 'Dish A', kind: 'dishName', where: 'dish "Dish A" name' },
    ])
    expect(result.missingText).toEqual(['id: dish "Dish A" name'])
  })

  it('uses DeepL where there is no manual text, and manual text everywhere else', () => {
    const result = build(partly(), languages, { translated: () => 'Dari DeepL' })
    expect(result.missingText).toEqual([])
    expect(result.menu.dishes[0].name).toEqual({ en: 'Dish A', id: 'Dari DeepL' })
    expect(result.menu.dishes[0].description).toEqual({ en: 'Tasty.', id: 'Enak.' })
    expect(result.menu).not.toHaveProperty('ui')
  })

  it('bakes translated interface text into the menu', () => {
    const french = TWO_LANGUAGES.map((l) =>
      l.code === 'fr' ? { ...l, released: true, mode: 'deepl' as const } : l,
    )
    const result = build(content(), french, { translated: (r) => `FR ${r.source}` })
    expect(result.menu.ui?.fr?.allergen).toMatch(/^FR If you have food allergies/)
    expect(result.menu.ui).not.toHaveProperty('id')
    expect(result.missingText).toEqual([])
  })

  it('can request every text, with the manual one alongside, for the preview', () => {
    const { translationRequests } = build(content(), languages, { ignoreManual: true })
    expect(translationRequests).toContainEqual(
      expect.objectContaining({ source: 'Dish A', manual: 'Hidangan A' }),
    )
    expect(translationRequests).toContainEqual(
      expect.objectContaining({ kind: 'ui', uiKey: 'soldOut', manual: 'Habis' }),
    )
    expect(new Set(translationRequests.map((r) => r.kind))).toEqual(
      new Set(['ui', 'dishName', 'description', 'note', 'addOn']),
    )
  })
})

describe('launch checks', () => {
  const unready = () =>
    build(content(dish({ description: undefined, photo: null, isSample: true })))

  it('lets a normal build through without a description or photo', () => {
    const result = unready()
    expect(blockingProblems(result, strict)).toEqual([])
    expect(result.menu.dishes[0]).not.toHaveProperty('description')
    expect(result.menu.dishes[0]).not.toHaveProperty('photo')
    expect(result.menu.dishes[0].isSample).toBe(true)
  })

  it('fails on sample content and missing photos or descriptions', () => {
    expect(blockingProblems(unready(), { ...strict, launchChecks: true })).toEqual([
      {
        title: 'Not ready to launch',
        lines: [
          'dish "Dish A" has no English description',
          'dish "Dish A" has no photo',
          'dish "Dish A" is marked as sample content',
        ],
      },
    ])
  })

  it('does not show a translated description that has no English', () => {
    const { menu } = build(content(dish({ description: { id: 'Enak.' } })))
    expect(menu.dishes[0]).not.toHaveProperty('description')
  })
})

describe('broken content', () => {
  const errorsFor = (raw: RawContent) => {
    const result = build(raw)
    // Never allowed, even in development.
    expect(blockingProblems(result, { ...strict, allowMissing: true })).not.toEqual([])
    return result.errors
  }

  it('rejects an empty dataset', () => {
    expect(errorsFor({ dishes: [], notes: [], addOns: [] })).toEqual(['Sanity returned no published dishes'])
  })

  it('rejects missing required fields and unknown tags', () => {
    expect(errorsFor(content(dish({ name: ' ', foodType: 'soup', order: null, tags: ['fish'] })))).toEqual([
      'dish "dish-a" has no English name',
      'dish "dish-a" has no valid food type',
      'dish "dish-a" has no position in its food type',
      'dish "dish-a" has an unknown tag "fish"',
    ])
  })

  it('rejects references to unpublished notes and add-ons', () => {
    expect(errorsFor(content(dish({ noteId: 'note-x', addOnIds: ['addon-x'] })))).toEqual([
      'dish "Dish A": its add-on "addon-x" is not published',
      'dish "Dish A": its group note "note-x" is not published',
    ])
  })

  it('rejects a used add-on without English text', () => {
    const raw = content()
    raw.addOns[0].name = { id: 'Telur goreng' }
    expect(errorsFor(raw)).toEqual(['add-on "addon-egg" has no English text'])
  })
})

describe('optionsError', () => {
  const allow = { launchChecks: false, allowMissing: true }

  it('allows missing text only in local builds without launch checks', () => {
    expect(optionsError(allow, {})).toBeNull()
    expect(optionsError(allow, { WORKERS_CI: '1' })).toMatch(/Cloudflare/)
    expect(optionsError({ ...allow, launchChecks: true }, {})).toMatch(/LAUNCH_CHECKS/)
    expect(optionsError(strict, { WORKERS_CI: '1' })).toBeNull()
  })
})
