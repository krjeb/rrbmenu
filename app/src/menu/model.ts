import type { LangCode } from '../config/languages'
import { missing } from '../i18n'
import type { DishOrderFields } from './types'

/** Text with a canonical English value and optional translations. */
export type Localized = { en: string } & Partial<Record<LangCode, string>>

/** Local paths of one transparent dish cutout, as WebP in two widths. */
export interface MenuPhoto {
  card: string
  popup: string
}

export interface MenuDish extends DishOrderFields {
  /** `name.en` is the canonical English name customers can say to the cashier. */
  name: Localized
  /** Absent until the client's description is entered (required at launch). */
  description?: Localized
  /** Required at launch. */
  photo?: MenuPhoto
  /** Shared extra description (e.g. the Fried Rice note). */
  noteId?: string
  addOnIds: string[]
  /** Sample or reused content that must never launch. */
  isSample?: boolean
}

/** Menu content baked into each build: public/content/menu.json (scripts/build-content.ts). */
export interface MenuData {
  dishes: MenuDish[]
  notes: Record<string, Localized>
  addOns: Record<string, Localized>
}

export function localize(text: Localized, lang: LangCode): string {
  return text[lang]?.trim() || missing(lang, text.en)
}
