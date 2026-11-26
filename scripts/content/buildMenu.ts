/**
 * Turns published Sanity content into the menu baked into the app, and lists what is wrong with it.
 * Pure: no network or files (see ../build-content.ts for those).
 */
import { LANGUAGES, type LangCode, type LanguageConfig } from '../../app/src/config/languages'
import { missingUiKeys } from '../../app/src/i18n'
import type { Localized, MenuData, MenuDish, MenuPhoto } from '../../app/src/menu/model'
import { compareMenuOrder } from '../../app/src/menu/ordering'
import { FOOD_TYPES, TAGS } from '../../app/src/menu/types'

type RawText = Partial<Record<string, unknown>> | null | undefined

export interface RawDish {
  _id: string
  name?: string | null
  nameTranslations?: RawText
  foodType?: string | null
  order?: number | null
  description?: RawText
  tags?: string[] | null
  noteId?: string | null
  addOnIds?: (string | null)[] | null
  photo?: { assetId?: string | null; url?: string | null } | null
  isSample?: boolean | null
}

export interface RawContent {
  dishes: RawDish[]
  notes: { _id: string; title?: string | null; text?: RawText }[]
  addOns: { _id: string; name?: RawText }[]
}

/** Run with the `published` perspective. One query, so the content is a single snapshot. */
export const CONTENT_QUERY = `{
  "dishes": *[_type == "dish"]{
    _id, name, nameTranslations, foodType, order, description, tags, isSample,
    "noteId": note._ref,
    "addOnIds": addOns[]._ref,
    "photo": photo.asset->{"assetId": _id, url}
  },
  "notes": *[_type == "dishNote"]{_id, title, text},
  "addOns": *[_type == "addOn"]{_id, name}
}`

/**
 * Widths in pixels. The popup shows a photo at 716 design px and a card at 352; on the
 * 2560×1600 Tab S7 FE that is about 1120 and 550 screen pixels. The client's photos are 1080 wide.
 */
export const PHOTO_WIDTHS = { card: 600, popup: 1080 } as const
const PHOTO_QUALITY = 82

/** Where the photos are served from, matching app/public/content/images/. */
export const PHOTO_PATH = '/content/images/'

/** A WebP to download from Sanity's image service and save as `file`. */
export interface PhotoDownload {
  url: string
  file: string
}

export interface BuildResult {
  menu: MenuData
  photos: PhotoDownload[]
  /** Broken content. The menu can't be built correctly. */
  errors: string[]
  /** Released languages' missing text. There is no fallback language, so this fails the build. */
  missingText: string[]
  /** Sample content, or missing photos or descriptions: not allowed at launch. */
  launchProblems: string[]
}

const clean = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const isOneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  (list as readonly unknown[]).includes(value)

export function buildMenu(content: RawContent, languages: readonly LanguageConfig[] = LANGUAGES): BuildResult {
  const errors: string[] = []
  const missingText: string[] = []
  const launchProblems: string[] = []
  const released = languages.filter((l) => l.released).map((l) => l.code)
  const translated = released.filter((code) => code !== 'en')

  for (const lang of released) {
    for (const key of missingUiKeys(lang)) missingText.push(`${lang}: interface text "${key}" (app/src/i18n/${lang}.json)`)
  }

  /**
   * The translation rule: English plus each released language's manual translation.
   * (M7 adds DeepL for languages in `deepl` mode, used only where there is no manual text.)
   * A missing translation is reported and left out; English never stands in for it.
   */
  function resolve(en: string, translations: RawText, where: string): Localized {
    const text: Localized = { en }
    for (const lang of translated) {
      const manual = clean(translations?.[lang])
      if (manual) text[lang] = manual
      else missingText.push(`${lang}: ${where}`)
    }
    return text
  }

  /** Resolves the notes or add-ons that dishes use. Unused ones never reach the menu. */
  function referenced<T extends { _id: string }>(
    documents: T[],
    kind: string,
    read: (document: T) => { label: string; text: RawText },
  ) {
    const byId = new Map(documents.map((d) => [d._id, d]))
    const used = new Map<string, Localized | null>()
    const use = (id: string, usedBy: string): boolean => {
      let text = used.get(id)
      if (text === undefined) {
        const document = byId.get(id)
        if (!document) {
          errors.push(`${usedBy}: its ${kind} "${id}" is not published`)
          return false
        }
        const { label, text: raw } = read(document)
        const en = clean(raw?.en)
        if (!en) errors.push(`${kind} "${label}" has no English text`)
        text = en ? resolve(en, raw, `${kind} "${label}"`) : null
        used.set(id, text)
      }
      return text !== null
    }
    const collect = () =>
      Object.fromEntries([...used].filter((entry): entry is [string, Localized] => entry[1] !== null))
    return { use, collect }
  }

  const notes = referenced(content.notes, 'group note', (n) => ({ label: clean(n.title) || n._id, text: n.text }))
  const addOns = referenced(content.addOns, 'add-on', (a) => ({
    label: clean(a.name?.en) || a._id,
    text: a.name,
  }))

  const photos = new Map<string, PhotoDownload>()
  function photoFor(assetId: string, url: string): MenuPhoto {
    const variant = (width: number) => {
      // The asset ID changes with the image's contents, so a saved file never goes stale.
      const file = `${assetId.replace(/^image-/, '')}-w${width}-q${PHOTO_QUALITY}.webp`
      photos.set(file, { file, url: `${url}?w=${width}&q=${PHOTO_QUALITY}&fm=webp&fit=max` })
      return PHOTO_PATH + file
    }
    return { card: variant(PHOTO_WIDTHS.card), popup: variant(PHOTO_WIDTHS.popup) }
  }

  if (content.dishes.length === 0) errors.push('Sanity returned no published dishes')

  const dishes: MenuDish[] = []
  // Sorted first, so that reports list problems in menu order.
  const rawDishes = [...content.dishes].sort((a, b) => {
    const key = (d: RawDish) => ({
      id: d._id,
      foodType: d.foodType as MenuDish['foodType'],
      order: d.order ?? 0,
      tags: [],
    })
    return compareMenuOrder(key(a), key(b))
  })

  for (const raw of rawDishes) {
    const name = clean(raw.name)
    const where = `dish "${name || raw._id}"`
    const { foodType, order } = raw
    if (!name) errors.push(`${where} has no English name`)
    if (!isOneOf(FOOD_TYPES, foodType)) errors.push(`${where} has no valid food type`)
    if (typeof order !== 'number') errors.push(`${where} has no position in its food type`)
    const tags = raw.tags ?? []
    for (const tag of tags) {
      if (!isOneOf(TAGS, tag)) errors.push(`${where} has an unknown tag "${tag}"`)
    }
    if (!name || !isOneOf(FOOD_TYPES, foodType) || typeof order !== 'number') continue

    const dish: MenuDish = {
      id: raw._id,
      foodType,
      order,
      tags: tags.filter((tag) => isOneOf(TAGS, tag)),
      name: resolve(name, raw.nameTranslations, `${where} name`),
      addOnIds: (raw.addOnIds ?? []).filter((id): id is string => !!id && addOns.use(id, where)),
    }

    const description = clean(raw.description?.en)
    if (description) dish.description = resolve(description, raw.description, `${where} description`)
    else launchProblems.push(`${where} has no English description`)

    if (raw.noteId && notes.use(raw.noteId, where)) dish.noteId = raw.noteId

    if (raw.photo?.assetId && raw.photo.url) dish.photo = photoFor(raw.photo.assetId, raw.photo.url)
    else launchProblems.push(`${where} has no photo`)

    if (raw.isSample) {
      dish.isSample = true
      launchProblems.push(`${where} is marked as sample content`)
    }
    dishes.push(dish)
  }

  return {
    menu: { dishes, notes: notes.collect(), addOns: addOns.collect() },
    photos: [...photos.values()],
    errors,
    missingText: sortByLanguage(missingText, released),
    launchProblems,
  }
}

/** Groups the report by language, keeping menu order within each. */
function sortByLanguage(lines: string[], languages: LangCode[]): string[] {
  return languages.flatMap((lang) => lines.filter((line) => line.startsWith(`${lang}: `)))
}

export interface BuildOptions {
  /** `LAUNCH_CHECKS=1`: also fail on `launchProblems`. */
  launchChecks: boolean
  /** Local development only: build anyway; the app marks the missing text on screen. */
  allowMissing: boolean
}

/** The report sections that stop the build under these options. Empty means it can go ahead. */
export function blockingProblems(result: BuildResult, options: BuildOptions) {
  return [
    { title: 'Broken content', lines: result.errors },
    { title: 'Missing text in released languages', lines: options.allowMissing ? [] : result.missingText },
    { title: 'Not ready to launch', lines: options.launchChecks ? result.launchProblems : [] },
  ].filter((section) => section.lines.length > 0)
}

/** `--allow-missing` must never produce a menu that customers see. */
export function optionsError(options: BuildOptions, env: Record<string, string | undefined>): string | null {
  if (!options.allowMissing) return null
  // Set by Cloudflare Workers Builds, which deploys.
  if (env.WORKERS_CI) return '--allow-missing is for local development and cannot be used on Cloudflare.'
  if (options.launchChecks) return '--allow-missing cannot be combined with LAUNCH_CHECKS=1.'
  return null
}
