import type { LangCode } from '../config/languages'
import { missing } from '../i18n'
import type { DishOrderFields } from './types'

/** Text with a canonical English value and optional translations. */
export type Localized = { en: string } & Partial<Record<LangCode, string>>

export interface MenuDish extends DishOrderFields {
  /** `name.en` is the canonical English name customers can say to the cashier. */
  name: Localized
  description: Localized
  /** URL of the transparent dish cutout. */
  photo: string
  /** Shared extra description (e.g. the Fried Rice note). */
  noteId?: string
  addOnIds: string[]
  /** Sample or reused content that must never launch. */
  isSample?: boolean
}

/** Menu content baked into each build (menu.json from M4). */
export interface MenuData {
  dishes: MenuDish[]
  notes: Record<string, Localized>
  addOns: Record<string, Localized>
}

export function localize(text: Localized, lang: LangCode): string {
  return text[lang]?.trim() || missing(lang, text.en)
}
